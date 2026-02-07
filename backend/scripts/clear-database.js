/**
 * Очистка всех таблиц в БД (PostgreSQL).
 * Запуск из папки backend: node scripts/clear-database.js
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const db = require("../models");

async function clearAllTables() {
  const { sequelize } = db;
  const queryInterface = sequelize.getQueryInterface();

  try {
    const [tables] = await sequelize.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`
    );
    const tableNames = tables.map((r) => r.tablename);
    if (tableNames.length === 0) {
      console.log("Нет таблиц в схеме public.");
      process.exit(0);
      return;
    }
    const quoted = tableNames.map((t) => `"${t}"`).join(", ");
    await sequelize.query(
      `TRUNCATE ${quoted} RESTART IDENTITY CASCADE`
    );
    console.log("Очищены таблицы:", tableNames.join(", "));
  } catch (err) {
    console.error("Ошибка очистки БД:", err.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

clearAllTables();
