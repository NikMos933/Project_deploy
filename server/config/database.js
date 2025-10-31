const { Pool } = require('pg');
require('dotenv').config();

console.log('\n=== ПРОВЕРКА .env ===');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD значение:', process.env.DB_PASSWORD);
console.log('DB_PASSWORD тип:', typeof process.env.DB_PASSWORD);
console.log('DB_PASSWORD длина:', process.env.DB_PASSWORD?.length);
console.log('====================\n');

if (typeof process.env.DB_PASSWORD !== 'string') {
  console.error('❌ ОШИБКА: DB_PASSWORD не строка! Значение:', process.env.DB_PASSWORD);
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: false
});

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'dnd_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',  // ← Если нет пароля, пустая строка
  ssl: false,
  // Тайм-ауты
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
};

console.log('Конфиг подключения:', {
  host: config.host,
  port: config.port,
  database: config.database,
  user: config.user,
  password: config.password ? '***' : 'ПУСТО',
  ssl: config.ssl
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

pool.on('connect', () => {
  console.log('✓ Успешное подключение к БД');
});

module.exports = pool;