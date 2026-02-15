const dotEnv = require("dotenv")
dotEnv.config({ path: `.env` });
module.exports = {
  development: {
    host: process.env.DB_HOST,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT || 5432,
    dialect: "postgres",
    logging: false,
    dialectOptions:
      process.env.DB_SSL !== "false"
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : {},
  },
  // Use the same configuration for production.
  // For local development: DB_HOST=localhost, DB_SSL=false
  // For production (Render): DB_SSL=true, credentials via environment variables.
  production: {
    host: process.env.DB_HOST,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT || 5432,
    dialect: "postgres",
    logging: false,
    dialectOptions:
      process.env.DB_SSL !== "false"
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : {},
  },
};