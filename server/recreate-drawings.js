const pool = require('./config/database');

(async () => {
  console.log('Recreating session_drawings table...');
  
  await pool.query('DROP TABLE IF EXISTS session_drawings CASCADE');
  console.log('Table dropped');
  
  await pool.query(`
    CREATE TABLE session_drawings (
      id SERIAL PRIMARY KEY,
      session_id INTEGER REFERENCES sessions(id) ON DELETE CASCADE,
      image_data TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('Table recreated with new schema!');
  
  await pool.end();
})();