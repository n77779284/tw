'use strict';

/**
 * DB Bootstrap: проверка схемы и миграции при старте.
 * Предотвращает падения на голой БД или БД со старой схемой.
 */

const db = require('../../../models');

/**
 * Проверяет существование таблицы
 */
async function tableExists(tableName) {
  try {
    const [results] = await db.sequelize.query(`
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = :tableName
      LIMIT 1
    `, { replacements: { tableName } });
    return Array.isArray(results) && results.length > 0;
  } catch (err) {
    return false;
  }
}

/**
 * Проверяет существование колонки в таблице
 */
async function columnExists(tableName, columnName) {
  try {
    const [results] = await db.sequelize.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = :tableName
        AND column_name = :columnName
      LIMIT 1
    `, { replacements: { tableName, columnName } });
    return Array.isArray(results) && results.length > 0;
  } catch (err) {
    return false;
  }
}

/**
 * Добавляет колонку, если её нет (PostgreSQL)
 */
async function ensureColumn(tableName, columnName, definition = 'TEXT DEFAULT \'\'') {
  try {
    const exists = await columnExists(tableName, columnName);
    if (!exists) {
      await db.sequelize.query(`
        ALTER TABLE "${tableName}"
        ADD COLUMN IF NOT EXISTS "${columnName}" ${definition}
      `);
      console.log(`✅ Колонка ${columnName} добавлена в ${tableName}`);
    }
  } catch (err) {
    console.warn(`⚠️ Не удалось добавить колонку ${columnName} в ${tableName}:`, err.message);
  }
}

/**
 * Запускает все необходимые миграции схемы (добавление отсутствующих колонок)
 */
async function runSchemaMigrations() {
  const migrations = [
    { table: 'Discord_server', column: 'banner_url', def: 'TEXT DEFAULT \'\'' },
  ];

  for (const m of migrations) {
    const tblExists = await tableExists(m.table);
    if (tblExists) {
      await ensureColumn(m.table, m.column, m.def);
    }
  }
}

/**
 * Безопасно проверяет, можно ли выполнять операции с таблицей (есть ли нужные колонки)
 */
async function validateUserTable() {
  return columnExists('Users', 'socket_id');
}

async function validateLanguageTables() {
  const langTable = await tableExists('Languages');
  const transTable = await tableExists('Language_translations');
  return { langTable, transTable };
}

module.exports = {
  tableExists,
  columnExists,
  ensureColumn,
  runSchemaMigrations,
  validateUserTable,
  validateLanguageTables,
};
