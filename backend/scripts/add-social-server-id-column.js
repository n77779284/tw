/**
 * Добавляет колонку server_id в таблицу Socials (шортсы привязываются к Discord-серверу).
 * Запуск из папки backend: node scripts/add-social-server-id-column.js
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const db = require("../models");

async function addColumn() {
  const { sequelize } = db;

  try {
    await sequelize.query(`
      ALTER TABLE "Socials"
        ADD COLUMN IF NOT EXISTS "server_id" UUID REFERENCES "Discord_server"("id") ON DELETE SET NULL;
    `);
    console.log("Колонка server_id добавлена в Socials.");
  } catch (err) {
    console.error("Ошибка миграции:", err.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
  process.exit(0);
}

addColumn();
