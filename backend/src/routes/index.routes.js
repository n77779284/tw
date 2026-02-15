const { Router } = require("express")

const userRoutes = require("./user.routes");
const socialRoutes = require("./social.routes")
const followRoutes = require("./follow.routes") 
const blockRoutes = require("./block.routes") 
const reportRoutes = require("./report.routes") 
const likeRoutes = require("./like.routes") 
const saveRoutes = require("./saves.routes") 
const commentRoutes = require("./comment.routes") 
const chatRoutes = require("./chat.routes") 
const productRoutes = require("./product.routes") 
const musicRoutes = require("./Music.routes") 
const giftRoutes = require("./gift.routes") 
const transactionRoutes = require("./transaction.routes") 
const liveRoutes = require("./live.routes") 
const hashtag_routes = require("./hashtag.routes")
const admin_routes= require("./admin.routes") 
const avatar_routes= require("./Avatar.routes") 
const language_routes= require("./Language.routes");
const discord_routes = require("./discord.routes");
const twitch_stream_routes = require("./twitch_stream.routes");
const { get_Config } = require("../controller/Admin_controller/ProjectConf.controller");

const router = Router();


router.use('/users', userRoutes);
router.use('/social', socialRoutes);
router.use('/follow', followRoutes);
router.use('/block', blockRoutes);
router.use('/report', reportRoutes);
router.use('/like', likeRoutes);
router.use('/save', saveRoutes);
router.use('/comment', commentRoutes);
router.use('/chat', chatRoutes);
router.use('/ecommerce',productRoutes );

router.use("/music" , musicRoutes)
router.use("/gift" , giftRoutes)
router.use("/transaction", transactionRoutes)
router.use("/live", liveRoutes )

router.use("/hashtag", hashtag_routes )

router.use("/avatar", avatar_routes )

router.use("/language", language_routes )
// Admin routes
router.use("/admin", admin_routes )

// Conf routes
router.get("/project_conf", get_Config)

// Discord (servers, channels, messages) — one DB, Sequelize
router.use("/discord", discord_routes);

// Twitch-style streaming with LiveKit
router.use("/twitch-stream", twitch_stream_routes);

module.exports = router;