const pool = require('./config/database');

async function testConnection() {
  try {
    console.log('Подключаюсь к БД...');
    console.log('HOST:', process.env.DB_HOST);
    console.log('PORT:', process.env.DB_PORT);
    console.log('NAME:', process.env.DB_NAME);
    console.log('USER:', process.env.DB_USER);
    console.log('PASSWORD:', process.env.DB_PASSWORD ? '***' : 'ПУСТОЙ');

    const result = await pool.query('SELECT NOW()');
    console.log('✓ Подключение успешно!');
    console.log('Текущее время БД:', result.rows[0]);
    process.exit(0);
  } catch (error) {
    console.error('✗ Ошибка подключения:', error.message);
    process.exit(1);
  }
}

testConnection();