const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

/**
 * GET /api/characters
 * Получить персонажей текущего пользователя
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const characters = await User.getCharacters(req.user.userId);
    res.json(characters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/characters
 * Создать нового персонажа
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, class: characterClass, race, level = 1 } = req.body;

    if (!name || !characterClass || !race) {
      return res.status(400).json({ error: 'Название, класс и раса обязательны' });
    }

    const result = await pool.query(
      `INSERT INTO characters 
       (user_id, name, class, race, level, skills, attacks, spells, equipment, abilities)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        req.user.userId,
        name,
        characterClass,
        race,
        level,
        JSON.stringify({}), // skills
        JSON.stringify([]), // attacks
        JSON.stringify([]), // spells
        JSON.stringify([]), // equipment
        JSON.stringify([])  // abilities
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/characters/:id
 * Получить персонажа по ID
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM characters WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Персонаж не найден' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/characters/:id
 * Обновить персонажа
 */
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, class: characterClass, race, ...otherData } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (name) {
      updates.push(`name = $${paramCount++}`);
      values.push(name);
    }
    if (characterClass) {
      updates.push(`class = $${paramCount++}`);
      values.push(characterClass);
    }
    if (race) {
      updates.push(`race = $${paramCount++}`);
      values.push(race);
    }

    for (const [key, value] of Object.entries(otherData)) {
      updates.push(`${key} = $${paramCount++}`);
      values.push(typeof value === 'object' ? JSON.stringify(value) : value);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Нет данных для обновления' });
    }

    values.push(req.params.id);
    values.push(req.user.userId);

    const query = `
      UPDATE characters 
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount++} AND user_id = $${paramCount++}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Персонаж не найден' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/characters/:id
 * Удалить персонажа
 */
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM characters WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Персонаж не найден' });
    }

    res.json({ message: 'Персонаж удалён' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;