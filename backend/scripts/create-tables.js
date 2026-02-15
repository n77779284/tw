/**
 * Создание всех таблиц в БД (PostgreSQL) через Sequelize sync.
 * Запуск из папки backend: node scripts/create-tables.js
 * 
 * Опции:
 * - DB_SYNC_FORCE=true - пересоздать все таблицы (удалит данные!)
 * - DB_SYNC_ALTER=true - изменить существующие таблицы (добавить колонки)
 * - По умолчанию: создаст только отсутствующие таблицы
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const db = require("../models");

async function createTables() {
  const { sequelize } = db;
  
  const force = process.env.DB_SYNC_FORCE === "true";
  const alter = process.env.DB_SYNC_ALTER === "true";
  
  if (force) {
    console.log("⚠️  ВНИМАНИЕ: DB_SYNC_FORCE=true - все таблицы будут пересозданы (данные удалятся!)");
  } else if (alter) {
    console.log("ℹ️  DB_SYNC_ALTER=true - существующие таблицы будут изменены");
  } else {
    console.log("ℹ️  Создание отсутствующих таблиц (без изменения существующих)");
  }

  try {
    await sequelize.sync({
      force: force,
      alter: alter,
    });
    
    console.log("✅ Таблицы успешно созданы/обновлены!");
    console.log("📊 Проверка таблиц...");
    
    const [tables] = await sequelize.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
    );
    
    if (tables.length > 0) {
      console.log(`\n📋 Найдено таблиц: ${tables.length}`);
      tables.forEach((table, index) => {
        console.log(`   ${index + 1}. ${table.tablename}`);
      });
    } else {
      console.log("⚠️  Таблицы не найдены");
    }
    
  } catch (err) {
    console.error("❌ Ошибка создания таблиц:", err.message);
    console.error(err);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

createTables();
