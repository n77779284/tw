/**
 * Добавляет колонки image_url и banner_url в таблицу Discord_channel.
 * Запуск из папки backend: node scripts/add-channel-image-columns.js
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const db = require("../models");

async function addColumns() {
  const { sequelize } = db;

  try {
    await sequelize.query(`
      ALTER TABLE "Discord_channel"
        ADD COLUMN IF NOT EXISTS "image_url" TEXT DEFAULT '',
        ADD COLUMN IF NOT EXISTS "banner_url" TEXT DEFAULT '';
    `);
    console.log("Колонки image_url и banner_url добавлены в Discord_channel.");
  } catch (err) {
    console.error("Ошибка миграции:", err.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
  process.exit(0);
}

addColumns();
