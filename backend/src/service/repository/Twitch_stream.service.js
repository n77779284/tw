const { Op } = require("sequelize");
const { Twitch_stream, User, Follow, Block, sequelize } = require("../../../models");

/**
 * Create or get stream for user
 */
async function getOrCreateStream(userId) {
  try {
    let stream = await Twitch_stream.findOne({
      where: { user_id: userId },
    });

    if (!stream) {
      stream = await Twitch_stream.create({
        user_id: userId,
        title: "Untitled Stream",
      });
    }

    return stream;
  } catch (error) {
    console.error("Error in getOrCreateStream:", error);
    throw error;
  }
}

/**
 * Get stream by user ID
 */
async function getStreamByUserId(userId, transaction = null) {
  try {
    const options = {
      where: { user_id: userId },
    };
    
    if (transaction) {
      options.transaction = transaction;
    }
    
    const stream = await Twitch_stream.findOne(options);
    return stream;
  } catch (error) {
    console.error("Error in getStreamByUserId:", error);
    throw error;
  }
}

/**
 * Get stream by ingress ID (for webhooks)
 */
async function getStreamByIngressId(ingressId) {
  try {
    const stream = await Twitch_stream.findOne({
      where: { ingress_id: ingressId },
    });
    return stream;
  } catch (error) {
    console.error("Error in getStreamByIngressId:", error);
    throw error;
  }
}

/**
 * Atomically clear ingress_id from all users except current user, then set it for current user
 * Uses a single atomic SQL statement to prevent race conditions
 */
async function setIngressIdAtomically(userId, ingressId, serverUrl, streamKey, transaction = null) {
  try {
    // Use a single atomic SQL statement that does both operations
    // This prevents race conditions by executing everything in one database operation
    // The query uses a CTE to first clear ingress_id from others, then set it for current user
    const atomicQuery = `
      WITH cleared AS (
        UPDATE "Twitch_streams"
        SET "ingress_id" = NULL, "server_url" = NULL, "stream_key" = NULL, "updatedAt" = NOW()
        WHERE "ingress_id" = :ingressId AND "user_id" != :userId
        RETURNING "user_id"
      )
      UPDATE "Twitch_streams"
      SET "ingress_id" = :ingressId, "server_url" = :serverUrl, "stream_key" = :streamKey, "updatedAt" = NOW()
      WHERE "user_id" = :userId
    `;

    const queryOptions = {
      replacements: { ingressId, userId, serverUrl, streamKey },
      type: sequelize.QueryTypes.RAW,
    };

    if (transaction) {
      queryOptions.transaction = transaction;
    }

    await sequelize.query(atomicQuery, queryOptions);
    
    return await getStreamByUserId(userId, transaction);
  } catch (error) {
    console.error("Error setting ingress_id atomically:", error);
    throw error;
  }
}

/**
 * Update stream
 */
async function updateStream(userId, updateData, transaction = null) {
  try {
    const options = {
      where: { user_id: userId },
    };
    
    if (transaction) {
      options.transaction = transaction;
    }

    const [updatedCount] = await Twitch_stream.update(updateData, options);

    if (updatedCount === 0) {
      return null;
    }

    return await getStreamByUserId(userId);
  } catch (error) {
    console.error("Error in updateStream:", error);
    throw error;
  }
}

/**
 * Update stream by ingress ID (for webhooks)
 */
async function updateStreamByIngressId(ingressId, updateData) {
  try {
    const [updatedCount] = await Twitch_stream.update(updateData, {
      where: { ingress_id: ingressId },
    });

    return updatedCount > 0;
  } catch (error) {
    console.error("Error in updateStreamByIngressId:", error);
    throw error;
  }
}

/**
 * Get all live streams with user info
 */
async function getLiveStreams(
  pagination = { page: 1, pageSize: 10 },
  excludedUserIds = []
) {
  try {
    const { page = 1, pageSize = 10 } = pagination;
    const offset = (Number(page) - 1) * Number(pageSize);
    const limit = Number(pageSize);

    const whereCondition = {
      is_live: true,
    };

    if (excludedUserIds.length > 0) {
      whereCondition.user_id = { [Op.notIn]: excludedUserIds };
    }

    const { rows, count } = await Twitch_stream.findAndCountAll({
      where: whereCondition,
      limit,
      offset,
      include: [
        {
          model: User,
          attributes: [
            "user_id",
            "user_name",
            "full_name",
            "profile_pic",
            "bio",
            "profile_verification_status",
          ],
        },
      ],
      order: [["updatedAt", "DESC"]],
    });

    return {
      Records: rows.map((row) => row.toJSON()),
      Pagination: {
        total_pages: Math.ceil(count / pageSize),
        total_records: Number(count),
        current_page: Number(page),
        records_per_page: Number(pageSize),
      },
    };
  } catch (error) {
    console.error("Error in getLiveStreams:", error);
    throw error;
  }
}

/**
 * Get all streams (including offline) with user info
 */
async function getAllStreams(
  pagination = { page: 1, pageSize: 20 },
  excludedUserIds = []
) {
  try {
    const { page = 1, pageSize = 20 } = pagination;
    const offset = (Number(page) - 1) * Number(pageSize);
    const limit = Number(pageSize);

    const whereCondition = {};

    if (excludedUserIds.length > 0) {
      whereCondition.user_id = { [Op.notIn]: excludedUserIds };
    }

    const { rows, count } = await Twitch_stream.findAndCountAll({
      where: whereCondition,
      limit,
      offset,
      include: [
        {
          model: User,
          attributes: [
            "user_id",
            "user_name",
            "full_name",
            "profile_pic",
            "bio",
            "profile_verification_status",
          ],
        },
      ],
      order: [
        ["is_live", "DESC"],
        ["updatedAt", "DESC"],
      ],
    });

    return {
      Records: rows.map((row) => row.toJSON()),
      Pagination: {
        total_pages: Math.ceil(count / pageSize),
        total_records: Number(count),
        current_page: Number(page),
        records_per_page: Number(pageSize),
      },
    };
  } catch (error) {
    console.error("Error in getAllStreams:", error);
    throw error;
  }
}

/**
 * Get stream with user data by username
 */
async function getStreamByUsername(username) {
  try {
    const user = await User.findOne({
      where: { user_name: username.toLowerCase() },
      attributes: [
        "user_id",
        "user_name",
        "full_name",
        "profile_pic",
        "bio",
        "profile_verification_status",
      ],
    });

    if (!user) {
      return null;
    }

    const stream = await Twitch_stream.findOne({
      where: { user_id: user.user_id },
    });

    if (!stream) {
      return null;
    }

    // Get followers count (Follow model uses "approved", not is_accepted)
    const followersCount = await Follow.count({
      where: { user_id: user.user_id, approved: true },
    });

    return {
      stream: stream.toJSON(),
      user: {
        ...user.toJSON(),
        followersCount,
      },
    };
  } catch (error) {
    console.error("Error in getStreamByUsername:", error);
    throw error;
  }
}

/**
 * Check if user is following another user
 */
async function isFollowing(followerId, followingId) {
  try {
    const follow = await Follow.findOne({
      where: {
        follower_id: followerId,
        user_id: followingId,
        approved: true,
      },
    });
    return !!follow;
  } catch (error) {
    console.error("Error in isFollowing:", error);
    return false;
  }
}

/**
 * Check if user is blocked by another user
 */
async function isBlockedBy(userId, blockerId) {
  try {
    const block = await Block.findOne({
      where: {
        user_id: blockerId,
        blocked_id: userId,
      },
    });
    return !!block;
  } catch (error) {
    console.error("Error in isBlockedBy:", error);
    return false;
  }
}

module.exports = {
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
};
