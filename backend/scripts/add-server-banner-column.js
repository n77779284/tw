/**
 * Добавляет колонку banner_url в таблицу Discord_server.
 * Запуск из папки backend: node scripts/add-server-banner-column.js
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const db = require("../models");

async function addColumn() {
  const { sequelize } = db;

  try {
    await sequelize.query(`
      ALTER TABLE "Discord_server"
        ADD COLUMN IF NOT EXISTS "banner_url" TEXT DEFAULT '';
    `);
    console.log("Колонка banner_url добавлена в Discord_server.");
  } catch (err) {
    console.error("Ошибка миграции:", err.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
  process.exit(0);
}

addColumn();
