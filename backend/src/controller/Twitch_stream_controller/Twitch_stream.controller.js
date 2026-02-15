const {
  IngressClient,
  IngressInput,
  IngressAudioEncodingPreset,
  IngressVideoEncodingPreset,
  RoomServiceClient,
  AccessToken,
  WebhookReceiver,
  TrackSource,
} = require("livekit-server-sdk");

const { generalResponse } = require("../../helper/response.helper");
const {
  getOrCreateStream,
  getStreamByUserId,
  getStreamByIngressId,
  updateStream,
  updateStreamByIngressId,
  setIngressIdAtomically,
  getLiveStreams,
  getAllStreams,
  getStreamByUsername,
  isFollowing,
  isBlockedBy,
} = require("../../service/repository/Twitch_stream.service");
const { sequelize } = require("../../../models");
const Sequelize = require("sequelize");
const { getUser } = require("../../service/repository/user.service");

// LiveKit config (trim to avoid whitespace issues)
const livekitUrl = (process.env.LIVEKIT_API_URL || "").trim();
const livekitKey = (process.env.LIVEKIT_API_KEY || "").trim();
const livekitSecret = (process.env.LIVEKIT_API_SECRET || "").trim();

// Initialize LiveKit clients
const roomService = new RoomServiceClient(livekitUrl, livekitKey, livekitSecret);
const ingressClient = new IngressClient(livekitUrl, livekitKey, livekitSecret);

const webhookReceiver = new WebhookReceiver(livekitKey, livekitSecret);

/**
 * Reset existing ingresses for user
 */
async function resetIngresses(hostIdentity) {
  try {
    const ingresses = await ingressClient.listIngress({
      roomName: hostIdentity,
    });

    const rooms = await roomService.listRooms([hostIdentity]);

    for (const room of rooms) {
      await roomService.deleteRoom(room.name);
    }

    for (const ingress of ingresses) {
      if (ingress.ingressId) {
        await ingressClient.deleteIngress(ingress.ingressId);
      }
    }
  } catch (error) {
    console.error("Error resetting ingresses:", error);
  }
}

/**
 * Create ingress for streaming (RTMP or WHIP)
 */
async function createIngress(req, res) {
  const userId = req.authData.user_id;
  let ingress = null;
  
  try {
    const { ingress_type = "RTMP" } = req.body;

    const user = await getUser({ user_id: userId });
    if (!user) {
      return generalResponse(res, {}, "User not found", false, true, 404);
    }

    // Get or create stream for user
    await getOrCreateStream(userId);

    // Reset existing ingresses in LiveKit first (like twitch-clone does)
    await resetIngresses(String(userId));

    const ingressType =
      ingress_type === "WHIP"
        ? IngressInput.WHIP_INPUT
        : IngressInput.RTMP_INPUT;

    const options = {
      name: user.user_name || user.full_name,
      roomName: String(userId),
      participantName: user.user_name || user.full_name,
      participantIdentity: String(userId),
    };

    if (ingressType === IngressInput.WHIP_INPUT) {
      options.bypassTranscoding = true;
    } else {
      options.video = {
        source: TrackSource.CAMERA,
        preset: IngressVideoEncodingPreset.H264_1080P_30FPS_3_LAYERS,
      };
      options.audio = {
        source: TrackSource.MICROPHONE,
        preset: IngressAudioEncodingPreset.OPUS_STEREO_96KBPS,
      };
    }

    // Create new ingress in LiveKit
    ingress = await ingressClient.createIngress(ingressType, options);

    if (!ingress || !ingress.url || !ingress.streamKey) {
      return generalResponse(
        res,
        {},
        "Failed to create ingress",
        false,
        true,
        500
      );
    }

    // Use transaction with SERIALIZABLE isolation level to ensure atomicity
    // This prevents race conditions and unique constraint violations
    const transaction = await sequelize.transaction({
      isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.SERIALIZABLE
    });
    
    try {
      // Atomically clear ingress_id from all users (including current if different) and set it for current user
      // This prevents unique constraint violations in a single atomic operation
      await setIngressIdAtomically(
        userId,
        ingress.ingressId,
        ingress.url,
        ingress.streamKey,
        transaction
      );

      // Commit transaction
      await transaction.commit();
    } catch (error) {
      // Rollback transaction on error
      await transaction.rollback();
      // Try to delete the ingress from LiveKit if DB update failed
      try {
        if (ingress?.ingressId) {
          await ingressClient.deleteIngress(ingress.ingressId);
        }
      } catch (deleteError) {
        console.error("Error deleting ingress after rollback:", deleteError);
      }
      throw error;
    }

    return generalResponse(
      res,
      {
        ingress_id: ingress.ingressId,
        server_url: ingress.url,
        stream_key: ingress.streamKey,
      },
      "Ingress created successfully",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error creating ingress:", error);
    
    // Handle unique constraint violation specifically
    if (error.name === "SequelizeUniqueConstraintError" && error.errors?.[0]?.path === "ingress_id" && ingress) {
      // Try to clear the conflicting ingress_id and retry
      try {
        const conflictingIngressId = error.fields?.ingress_id || ingress.ingressId;
        const conflictingStream = await getStreamByIngressId(conflictingIngressId);
        if (conflictingStream && conflictingStream.user_id !== userId) {
          await updateStream(conflictingStream.user_id, {
            ingress_id: null,
            server_url: null,
            stream_key: null,
          });
          // Retry updating current user
          await updateStream(userId, {
            ingress_id: ingress.ingressId,
            server_url: ingress.url,
            stream_key: ingress.streamKey,
          });
          return generalResponse(
            res,
            {
              ingress_id: ingress.ingressId,
              server_url: ingress.url,
              stream_key: ingress.streamKey,
            },
            "Ingress created successfully",
            true,
            false,
            200
          );
        }
      } catch (retryError) {
        console.error("Error retrying ingress creation:", retryError);
      }
    }
    
    return generalResponse(
      res,
      {},
      "Something went wrong while creating ingress",
      false,
      true,
      500
    );
  }
}

/**
 * Create viewer token for watching stream
 */
async function createViewerToken(req, res) {
  try {
    const { host_user_id } = req.body;

    if (!host_user_id) {
      return generalResponse(
        res,
        {},
        "Host user ID is required",
        false,
        true,
        400
      );
    }

    const host = await getUser({ user_id: host_user_id });
    if (!host) {
      return generalResponse(res, {}, "Host not found", false, true, 404);
    }

    let viewerIdentity;
    let viewerName;

    // Check if user is authenticated
    if (req.authData && req.authData.user_id) {
      const viewer = await getUser({ user_id: req.authData.user_id });

      // Check if viewer is blocked
      const blocked = await isBlockedBy(req.authData.user_id, host_user_id);
      if (blocked) {
        return generalResponse(
          res,
          {},
          "You are blocked by this user",
          false,
          true,
          403
        );
      }

      const isHost = req.authData.user_id === host_user_id;
      viewerIdentity = isHost
        ? `Host-${req.authData.user_id}`
        : String(req.authData.user_id);
      viewerName = viewer?.user_name || viewer?.full_name || "Viewer";
    } else {
      // Guest user
      viewerIdentity = `guest-${Math.floor(Math.random() * 100000)}`;
      viewerName = viewerIdentity;
    }

    const token = new AccessToken(
      livekitKey,
      livekitSecret,
      {
        identity: viewerIdentity,
        name: viewerName,
      }
    );

    token.addGrant({
      room: String(host_user_id),
      roomJoin: true,
      canPublish: false,
      canPublishData: true,
    });

    const jwt = await token.toJwt();

    return generalResponse(
      res,
      { token: jwt },
      "Token created successfully",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error creating viewer token:", error);
    return generalResponse(
      res,
      {},
      "Something went wrong while creating token",
      false,
      true,
      500
    );
  }
}

/**
 * Get current user's stream settings
 */
async function getMyStream(req, res) {
  try {
    const userId = req.authData.user_id;

    const stream = await getOrCreateStream(userId);

    return generalResponse(
      res,
      { stream },
      "Stream fetched successfully",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error fetching stream:", error);
    return generalResponse(
      res,
      {},
      "Something went wrong while fetching stream",
      false,
      true,
      500
    );
  }
}

/**
 * Update stream settings
 */
async function updateMyStream(req, res) {
  try {
    const userId = req.authData.user_id;
    const { title, thumbnail, is_chat_enabled, is_chat_delayed, is_chat_followers_only } =
      req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (thumbnail !== undefined) updateData.thumbnail = thumbnail;
    if (is_chat_enabled !== undefined) updateData.is_chat_enabled = is_chat_enabled;
    if (is_chat_delayed !== undefined) updateData.is_chat_delayed = is_chat_delayed;
    if (is_chat_followers_only !== undefined)
      updateData.is_chat_followers_only = is_chat_followers_only;

    const stream = await updateStream(userId, updateData);

    if (!stream) {
      return generalResponse(res, {}, "Stream not found", false, true, 404);
    }

    return generalResponse(
      res,
      { stream },
      "Stream updated successfully",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error updating stream:", error);
    return generalResponse(
      res,
      {},
      "Something went wrong while updating stream",
      false,
      true,
      500
    );
  }
}

/**
 * Get all live streams
 */
async function getLiveStreamsList(req, res) {
  try {
    const { page = 1, pageSize = 20 } = req.body;

    const excludedUserIds = [];

    const streams = await getLiveStreams({ page, pageSize }, excludedUserIds);

    return generalResponse(
      res,
      streams,
      "Live streams fetched successfully",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error fetching live streams:", error);
    return generalResponse(
      res,
      {},
      "Something went wrong while fetching streams",
      false,
      true,
      500
    );
  }
}

/**
 * Get all streams (including offline)
 */
async function getAllStreamsList(req, res) {
  try {
    const { page = 1, pageSize = 20 } = req.body;

    const excludedUserIds = [];

    const streams = await getAllStreams({ page, pageSize }, excludedUserIds);

    return generalResponse(
      res,
      streams,
      "Streams fetched successfully",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error fetching streams:", error);
    return generalResponse(
      res,
      {},
      "Something went wrong while fetching streams",
      false,
      true,
      500
    );
  }
}

/**
 * Get stream by username (for viewing)
 */
async function getStreamByUsernamePage(req, res) {
  try {
    const { username } = req.params;

    if (!username) {
      return generalResponse(res, {}, "Username is required", false, true, 400);
    }

    const result = await getStreamByUsername(username);

    if (!result) {
      return generalResponse(res, {}, "Stream not found", false, true, 404);
    }

    // Check if viewer is blocked
    if (req.authData && req.authData.user_id) {
      const blocked = await isBlockedBy(
        req.authData.user_id,
        result.user.user_id
      );
      if (blocked) {
        return generalResponse(
          res,
          {},
          "You are blocked by this user",
          false,
          true,
          403
        );
      }

      // Check if following
      const following = await isFollowing(
        req.authData.user_id,
        result.user.user_id
      );
      result.isFollowing = following;
    } else {
      result.isFollowing = false;
    }

    return generalResponse(
      res,
      result,
      "Stream fetched successfully",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error fetching stream by username:", error);
    return generalResponse(
      res,
      {},
      "Something went wrong while fetching stream",
      false,
      true,
      500
    );
  }
}

/**
 * LiveKit webhook handler
 */
async function livekitWebhook(req, res) {
  const log = (msg, data) => console.log(`[LiveKit Webhook] ${msg}`, data ?? "");
  log("Request received");

  try {
    const body = req.body;
    const authorization = req.headers.authorization;

    log("Body type:", typeof body);

    if (!authorization) {
      log("Rejected: No authorization header");
      return res.status(400).send("No authorization header");
    }

    // SHA256 verification requires the exact raw body; parsed/stringified body will not match
    const bodyText = req.rawBody ?? (typeof body === "string" ? body : null);
    if (!bodyText) {
      log("Rejected: raw body not preserved (use express.raw for application/webhook+json)");
      return res.status(500).send("Webhook misconfiguration: raw body required");
    }

    const event = await webhookReceiver.receive(bodyText, authorization);

    log("Parsed event:", event.event);

    if (event.event === "ingress_started") {
      const ingressId = event.ingressInfo?.ingressId;
      if (ingressId) {
        const updated = await updateStreamByIngressId(ingressId, { is_live: true });
        log(`Stream ${ingressId} is now live`, updated ? "DB updated OK" : "No stream found for ingress_id");
      } else {
        log("ingress_started but no ingressId in payload");
      }
    }

    if (event.event === "ingress_ended") {
      const ingressId = event.ingressInfo?.ingressId;
      if (ingressId) {
        const updated = await updateStreamByIngressId(ingressId, { is_live: false });
        log(`Stream ${ingressId} is now offline`, updated ? "DB updated OK" : "No stream found for ingress_id");
      } else {
        log("ingress_ended but no ingressId in payload");
      }
    }

    log("Response: 200 OK");
    return res.status(200).send("ok");
  } catch (error) {
    console.error("[LiveKit Webhook] Error:", error.message);
    console.error("[LiveKit Webhook] Stack:", error.stack);
    return res.status(500).send("Error processing webhook");
  }
}

/**
 * Test webhook endpoint (for local dev, no LiveKit signature).
 * POST body: { event: "ingress_started" | "ingress_ended", ingress_id: "xxx" }
 */
async function livekitWebhookTest(req, res) {
  const log = (msg, data) => console.log(`[LiveKit Webhook TEST] ${msg}`, data ?? "");

  try {
    const { event, ingress_id } = req.body || {};
    log("Test webhook received", { event, ingress_id });

    if (!event || !ingress_id) {
      return res.status(400).json({
        success: false,
        error: "Required: event (ingress_started|ingress_ended) and ingress_id",
        example: { event: "ingress_started", ingress_id: "IN_xxxx" },
      });
    }

    const isLive = event === "ingress_started";
    const updated = await updateStreamByIngressId(ingress_id, { is_live: isLive });

    log(`Set is_live=${isLive} for ingress ${ingress_id}`, updated ? "OK" : "No stream found");

    return res.status(200).json({
      success: true,
      event,
      ingress_id,
      is_live: isLive,
      db_updated: !!updated,
    });
  } catch (error) {
    console.error("[LiveKit Webhook TEST] Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * Block user from stream (kick from room)
 */
async function blockFromStream(req, res) {
  try {
    const userId = req.authData.user_id;
    const { participant_id } = req.body;

    if (!participant_id) {
      return generalResponse(
        res,
        {},
        "Participant ID is required",
        false,
        true,
        400
      );
    }

    try {
      await roomService.removeParticipant(String(userId), participant_id);
    } catch (error) {
      console.error("Error removing participant:", error);
    }

    return generalResponse(
      res,
      {},
      "User removed from stream",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error blocking from stream:", error);
    return generalResponse(
      res,
      {},
      "Something went wrong",
      false,
      true,
      500
    );
  }
}

/**
 * Upload stream thumbnail (current/last frame). Called by viewers while watching live.
 * Updates the stream's thumbnail so cards show the latest frame instead of black.
 */
async function uploadStreamThumbnailPage(req, res) {
  try {
    const { username } = req.params;
    if (!username) {
      return generalResponse(res, {}, "Username is required", false, true, 400);
    }
    if (!req.file || !req.file.path) {
      return generalResponse(
        res,
        {},
        "Thumbnail image is required",
        false,
        true,
        400
      );
    }

    const result = await getStreamByUsername(username);
    if (!result || !result.stream) {
      return generalResponse(res, {}, "Stream not found", false, true, 404);
    }
    if (!result.stream.is_live) {
      return generalResponse(
        res,
        {},
        "Thumbnail can only be updated for live streams",
        false,
        true,
        400
      );
    }

    const relativePath = req.file.path.replace(/^\.\/?/, "");
    const updated = await updateStream(result.stream.user_id, {
      thumbnail: relativePath,
    });

    if (!updated) {
      return generalResponse(
        res,
        {},
        "Failed to update stream thumbnail",
        false,
        true,
        500
      );
    }

    return generalResponse(
      res,
      { stream: updated.toJSON ? updated.toJSON() : updated },
      "Thumbnail updated",
      true,
      false,
      200
    );
  } catch (error) {
    console.error("Error uploading stream thumbnail:", error);
    return generalResponse(
      res,
      {},
      "Something went wrong while uploading thumbnail",
      false,
      true,
      500
    );
  }
}

module.exports = {
  createIngress,
  createViewerToken,
  getMyStream,
  updateMyStream,
  getLiveStreamsList,
  getAllStreamsList,
  getStreamByUsernamePage,
  uploadStreamThumbnailPage,
  livekitWebhook,
  livekitWebhookTest,
  blockFromStream,
};
