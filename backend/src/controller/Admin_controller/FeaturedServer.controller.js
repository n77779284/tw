const { generalResponse } = require("../../helper/response.helper");
const discordService = require("../../service/repository/Discord.service");

/** GET list of all Discord servers (for admin dropdown) */
async function getAllServers(req, res) {
  try {
    const servers = await discordService.getAllServersForAdmin();
    const data = servers.map((s) => ({
      id: s.id,
      name: s.name,
      imageUrl: s.imageUrl,
      inviteCode: s.invite_code,
    }));
    return generalResponse(res, data, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

/** GET list of featured (promotional) servers */
async function getFeaturedList(req, res) {
  try {
    const servers = await discordService.getFeaturedServers();
    const data = servers.map((s) => discordService.toJSON(s));
    return generalResponse(res, data, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

/** POST add server to featured */
async function addFeatured(req, res) {
  try {
    const { server_id } = req.body;
    if (!server_id) return generalResponse(res, null, "server_id required", false, true, 400);
    const server = await discordService.addFeaturedServer(server_id);
    if (!server) return generalResponse(res, null, "Server not found", false, true, 404);
    return generalResponse(res, discordService.toJSON(server), "Added to featured", true, false, 201);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

/** POST remove server from featured */
async function removeFeatured(req, res) {
  try {
    const { server_id } = req.body;
    if (!server_id) return generalResponse(res, null, "server_id required", false, true, 400);
    const ok = await discordService.removeFeaturedServer(server_id);
    if (!ok) return generalResponse(res, null, "Not in featured list", false, true, 404);
    return generalResponse(res, {}, "Removed from featured", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

module.exports = {
  getAllServers,
  getFeaturedList,
  addFeatured,
  removeFeatured,
};
