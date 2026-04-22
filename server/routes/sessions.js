const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.id, s.name, s.code, s.gm_id,
             u.username as gm_name,
             (SELECT COUNT(*) FROM session_players sp WHERE sp.session_id = s.id) as player_count
      FROM sessions s
      LEFT JOIN users u ON s.gm_id = u.id
      WHERE s.is_active = TRUE
        AND (
          s.gm_id = $1
          OR EXISTS (
            SELECT 1 FROM session_players sp 
            WHERE sp.session_id = s.id AND sp.user_id = $1
          )
        )
      ORDER BY s.created_at DESC
    `, [req.user.userId]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Название сессии обязательно' });
    }

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      return res.status(400).json({ error: 'Название должно содержать минимум 2 символа' });
    }
    if (trimmedName.length > 100) {
      return res.status(400).json({ error: 'Название должно содержать максимум 100 символов' });
    }

    let code = generateCode();
    let attempts = 0;
    while (attempts < 10) {
      const existing = await pool.query('SELECT id FROM sessions WHERE code = $1', [code]);
      if (existing.rows.length === 0) break;
      code = generateCode();
      attempts++;
    }

    const result = await pool.query(
      `INSERT INTO sessions (name, code, gm_id) 
       VALUES ($1, $2, $3) RETURNING *`,
      [name, code, req.user.userId]
    );

    await pool.query(
      `INSERT INTO session_players (session_id, user_id, username, is_gm) VALUES ($1, $2, $3, TRUE)`,
      [result.rows[0].id, req.user.userId, req.user.username]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:code', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, 
             u.username as gm_name
      FROM sessions s
      LEFT JOIN users u ON s.gm_id = u.id
      WHERE s.code = $1 AND s.is_active = TRUE
    `, [req.params.code]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Сессия не найдена' });
    }

    const playersResult = await pool.query(`
      SELECT user_id, username, is_gm, joined_at
      FROM session_players
      WHERE session_id = $1
    `, [result.rows[0].id]);

    const messagesResult = await pool.query(`
      SELECT username, text, type, created_at
      FROM session_messages
      WHERE session_id = $1
      ORDER BY created_at ASC
      LIMIT 100
    `, [result.rows[0].id]);

    const drawingsResult = await pool.query(`
      SELECT image_data
      FROM session_drawings
      WHERE session_id = $1
    `, [result.rows[0].id]);

    res.json({
      ...result.rows[0],
      players: playersResult.rows,
      messages: messagesResult.rows,
      drawings: drawingsResult.rows[0]?.image_data || null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:code/join', authenticateToken, async (req, res) => {
  try {
    const sessionResult = await pool.query(
      'SELECT * FROM sessions WHERE code = $1 AND is_active = TRUE',
      [req.params.code]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Сессия не найдена' });
    }

    const existingPlayer = await pool.query(
      'SELECT * FROM session_players WHERE session_id = $1 AND user_id = $2',
      [sessionResult.rows[0].id, req.user.userId]
    );

    if (existingPlayer.rows.length === 0) {
      await pool.query(
        `INSERT INTO session_players (session_id, user_id, username, is_gm) 
         VALUES ($1, $2, $3, FALSE)`,
        [sessionResult.rows[0].id, req.user.userId, req.user.username]
      );
    }

    res.json(sessionResult.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:code/players', authenticateToken, async (req, res) => {
  try {
    const sessionResult = await pool.query(
      'SELECT id FROM sessions WHERE code = $1 AND is_active = TRUE',
      [req.params.code]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Сессия не найдена' });
    }

    const playersResult = await pool.query(
      'SELECT user_id, username, is_gm FROM session_players WHERE session_id = $1',
      [sessionResult.rows[0].id]
    );

    res.json(playersResult.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:code', authenticateToken, async (req, res) => {
  try {
    const sessionResult = await pool.query(
      'SELECT * FROM sessions WHERE code = $1 AND is_active = TRUE',
      [req.params.code]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Сессия не найдена' });
    }

    const session = sessionResult.rows[0];
    if (session.gm_id !== req.user.userId) {
      return res.status(403).json({ error: 'Только GM может удалить комнату' });
    }

    await pool.query('DELETE FROM session_messages WHERE session_id = $1', [session.id]);
    await pool.query('DELETE FROM session_players WHERE session_id = $1', [session.id]);
    await pool.query('DELETE FROM sessions WHERE id = $1', [session.id]);

    res.json({ message: 'Комната удалена' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;