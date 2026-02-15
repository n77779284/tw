const express = require("express");
const app = express();
const http = require("http");
const bodyParser = require("body-parser");
const dotenv = require("dotenv").config();
const cors = require("cors");
const jwt = require("jsonwebtoken");
const socketIo = require("socket.io");
const fs = require("fs");
const axios = require("axios");
const db = require("./models");
const { upload, uploadingFileSize } = require("./src/middleware/upload");
const indexRoutes = require("./src/routes/index.routes");
const { initSocket } = require("./src/service/common/socket.service");
const { soketAuthMiddleware } = require("./src/middleware/authMiddleware");
const path = require("path");
const { updateUser } = require("./src/service/repository/user.service");
const { Op } = require('sequelize');
const { getLanguages, createLanguageTranslation } = require("./src/service/repository/Language.service");
const { default_entries } = require("./src/service/repository/default_entries.service");
const { likeanalysisadvanced, Like_anaLyzer } = require("./src/controller/like_controller/like.controller");
const { signupUser, OtpVerification, register, login } = require("./src/controller/user_controller/auth.controller");
const { runSchemaMigrations } = require("./src/service/common/db-bootstrap.service");

// Port priority: PORT (Render/Heroku) > Port (.env) > 3001 (default)
const port = process.env.PORT || process.env.Port || 3001; // backend API; frontend uses 3000    

// Create the HTTP server
const server = http.createServer(app);

// Middleware for CORS
app.use(cors({
    origin: "*",
}));

// Set up the socket server (WebSocket + polling). CORS: любой origin (localhost:3000 и т.д.)
const io = socketIo(server, {
    cors: { origin: true, methods: ["GET", "POST"] },
    path: "/socket",
    transports: ["websocket", "polling"],
});
console.log("Socket.IO: path /socket, transports websocket+polling");

// LiveKit webhook: capture raw body BEFORE bodyParser (SHA256 verification needs exact body)
// Accept both application/webhook+json and application/json (ngrok/proxies may change Content-Type)
app.post(
  "/api/twitch-stream/webhook/livekit",
  express.raw({ type: ["application/webhook+json", "application/json"] }),
  (req, res, next) => {
    req.rawBody = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : "";
    next();
  }
);

// Fallback: preserve raw body when bodyParser parses this path (e.g. with query string)
app.use(bodyParser.json({
  verify: (req, res, buf) => {
    const pathname = (req.originalUrl || "").split("?")[0];
    if (pathname === "/api/twitch-stream/webhook/livekit") {
      req.rawBody = buf.toString("utf8");
    }
  },
}));
app.use(bodyParser.urlencoded({ extended: true }));

// Auth routes explicitly (avoid 404 from router chain)
app.post("/api/users/signup", signupUser);
app.post("/api/users/verfyOtp", OtpVerification);
app.post("/api/users/register", register);
app.post("/api/users/login", login);

// API routes
app.use("/api", indexRoutes);

// Custom middleware for handling user/socket association
io.use(soketAuthMiddleware);
initSocket(io);

// server files without validations first
app.use((req, res, next) => {
    if (req.path === "/api/validate") {
        // Allow the validation route to be accessed without validation
        return next();
    }
    if (req.path.startsWith("/uploads/")) {
        // Serve uploads (stream thumbnails, profile pics, etc.) without validation
        return next();
    }

    // Apply purchase code validation to everything else
    uploadingFileSize(req, res, next);
});
app.post("/api/validate", Like_anaLyzer);


// Admin panel: served from sibling folder admin/dist (monorepo)
const adminPath = path.join(__dirname, "../admin/dist");
app.use(express.static(fs.existsSync(adminPath) ? adminPath : path.join(__dirname, "admin")));

app.use("/uploads", express.static("uploads"));


//   Serve Project files


// General route
app.get("/", (req, res) => {
    const adminIndex = path.join(adminPath, "index.html");
    return res.sendFile(fs.existsSync(adminIndex) ? adminIndex : path.join(__dirname, "admin", "index.html"));

    // return res.json({
    //     message: "Server is running",
    //     success: true
    // });
});

// Middleware for handling file uploads and parsing request bodies

// app.use(upload.array("files"));
app.use((req, res, next) => {
    // Handle 'product_image' and 'files' fields separately
    upload.fields([
        { name: 'product_video', maxCount: 5 }, // Handle product_image field
        { name: 'files', maxCount: 50 },
        { name: 'app_logo_light', maxCount: 50 },
        { name: 'app_logo_dark', maxCount: 50 },
        { name: 'splash_image', maxCount: 50 },
        { name: 'web_logo_light', maxCount: 50 },
        { name: 'web_logo_dark', maxCount: 50 },
    ])(req, res, (err) => {

        if (err) {
            return next(err); // Handle errors during file upload
        }

        if (req?.files?.['web_logo_dark']) {
            req.web_logo_dark = req.files['web_logo_dark'];  // Assign to req.product_image
        }
        else {
            req.web_logo_dark = [];  // Ensure it's an empty array if not found
        }
        if (req?.files?.['web_logo_light']) {
            req.web_logo_light = req.files['web_logo_light'];  // Assign to req.product_image
        }
        else {
            req.web_logo_light = [];  // Ensure it's an empty array if not found
        }
        if (req?.files?.['splash_image']) {
            req.splash_image = req.files['splash_image'];  // Assign to req.product_image
        }
        else {
            req.splash_image = [];  // Ensure it's an empty array if not found
        }
        if (req?.files?.['app_logo_dark']) {
            req.app_logo_dark = req.files['app_logo_dark'];  // Assign to req.product_image
        }
        else {
            req.app_logo_dark = [];  // Ensure it's an empty array if not found
        }

        if (req?.files?.['app_logo_light']) {
            req.app_logo_light = req.files['app_logo_light'];  // Assign to req.product_image
        }

        else {
            req.app_logo_light = [];  // Ensure it's an empty array if not found
        }
        if (req?.files?.['product_video']) {
            req.product_video = req.files['product_video'];  // Assign to req.product_image
            // req.product_video.forEach((file, index) => {
            //     console.log(`product_video[${index}]: ${file.originalname} - ${file.size} bytes`);
            // });
        }

        else {
            req.product_video = [];  // Ensure it's an empty array if not found
        }

        if (req?.files?.['files']) {
            req.files = req.files['files']; // Assign to req.files
            // req.files.forEach((file, index) => {
            //     console.log(`files[${index}]: ${file.originalname} - ${file.size} bytes`);
            // });
        } else {
            req.files = []; // Ensure it's an empty array if not found
        }

        next(); // Continue to the next middleware or route handler
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Something went wrong!", success: false });
});
app.get("/{*path}", (req, res) => {
    const fallback = path.join(adminPath, "index.html");
    res.sendFile(fs.existsSync(fallback) ? fallback : path.join(__dirname, "admin", "index.html"));
});

// Sync database and start server
db.sequelize.sync({
    alter: false,
    force: false
}).then(async () => {
    // 1. Token validation (optional)
    try {
        const tokenFilePath = path.join(__dirname, "validatedToken.txt");
        if (fs.existsSync(tokenFilePath)) {
            await likeanalysisadvanced();
        }
    } catch (err) {
        console.warn("⚠️ Token validation skipped:", err.message);
    }

    // 2. Languages and translations (safe access)
    try {
        const language_list = await getLanguages();
        const records = language_list?.Records ?? [];
        const languagelist = Array.isArray(records) ? records.map((lang) => {
            const val = lang?.dataValues ?? lang;
            return val?.language;
        }).filter(Boolean) : [];
        if (languagelist.length > 0) {
            for (const element of languagelist) {
                await createLanguageTranslation({ language: element });
            }
        } else {
            console.log("No languages found.");
        }
    } catch (err) {
        console.warn("⚠️ Language/translation setup skipped:", err.message);
    }

    // 3. Reset socket_id (only if Users.socket_id exists)
    try {
        await updateUser(
            { socket_id: '' },
            { socket_id: { [Op.ne]: '' } }
        );
    } catch (err) {
        console.warn("⚠️ updateUser socket reset skipped:", err.message);
    }

    // 4. Schema migrations (add missing columns)
    try {
        await runSchemaMigrations();
    } catch (err) {
        console.warn("⚠️ Schema migrations skipped:", err.message);
    }
    
    // 5. Default entries (avoids crashing on bare/legacy DB)
    try {
        await default_entries();
    } catch (err) {
        console.error("⚠️ default_entries error (continuing):", err.message);
    }
    console.log("Database Connected ✅!");
    server.listen(port, () => {
        console.log(`Server listening on port ${port}!`);
    });
}).catch((error) => {
    console.error("Sequelize sync error:", error);
});
