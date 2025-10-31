const express = require('express');
const pool = require('../config/database');
const authenticateToken = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

/**
 * GET /api/characters
 * Получить всех персонажей пользователя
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
 * GET /api/characters/:id
 * Получить одного персонажа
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
    console.error('Ошибка получения персонажа:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/characters
 * Создать нового персонажа
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      class: characterClass,
      race,
      level = 1,
      background,
      alignment,
      strength,
      dexterity,
      constitution,
      intelligence,
      wisdom,
      charisma,
      armor_class,
      initiative,
      speed,
      proficiency_bonus,
      max_hp,
      current_hp,
      temporary_hp,
      skills,
      attacks,
      spells,
      equipment,
      abilities,
      traits,
      ideals,
      bonds,
      flaws,
      appearance,
      backstory,
      allies_organizations,
      treasures,
      features
    } = req.body;

    if (!name || !characterClass || !race) {
      return res.status(400).json({ error: 'Название, класс и раса обязательны' });
    }

    const result = await pool.query(
      `INSERT INTO characters 
       (user_id, name, class, race, level, background, alignment,
        strength, dexterity, constitution, intelligence, wisdom, charisma,
        armor_class, initiative, speed, proficiency_bonus, 
        max_hp, current_hp, temporary_hp,
        skills, attacks, spells, equipment, abilities,
        traits, ideals, bonds, flaws, appearance, backstory,
        allies_organizations, treasures, features)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
               $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25,
               $26, $27, $28, $29, $30, $31, $32, $33, $34)
       RETURNING *`,
      [
        req.user.userId,
        name,
        characterClass,
        race,
        level,
        background,
        alignment,
        strength || 10,
        dexterity || 10,
        constitution || 10,
        intelligence || 10,
        wisdom || 10,
        charisma || 10,
        armor_class || 10,
        initiative || 0,
        speed || 30,
        proficiency_bonus || 2,
        max_hp || 10,
        current_hp || 10,
        temporary_hp || 0,
        JSON.stringify(skills || {}),
        JSON.stringify(attacks || []),
        JSON.stringify(spells || []),
        JSON.stringify(equipment || []),
        JSON.stringify(abilities || []),
        traits,
        ideals,
        bonds,
        flaws,
        appearance,
        backstory,
        allies_organizations,
        treasures,
        features
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка создания персонажа:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/characters/:id
 * Обновить персонажа
 */
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      class: characterClass,
      race,
      level,
      background,
      alignment,
      strength,
      dexterity,
      constitution,
      intelligence,
      wisdom,
      charisma,
      armor_class,
      initiative,
      speed,
      proficiency_bonus,
      max_hp,
      current_hp,
      temporary_hp,
      skills,
      attacks,
      spells,
      equipment,
      abilities,
      traits,
      ideals,
      bonds,
      flaws,
      appearance,
      backstory,
      allies_organizations,
      treasures,
      features
    } = req.body;

    const result = await pool.query(
      `UPDATE characters 
       SET name = COALESCE($1, name),
           class = COALESCE($2, class),
           race = COALESCE($3, race),
           level = COALESCE($4, level),
           background = COALESCE($5, background),
           alignment = COALESCE($6, alignment),
           strength = COALESCE($7, strength),
           dexterity = COALESCE($8, dexterity),
           constitution = COALESCE($9, constitution),
           intelligence = COALESCE($10, intelligence),
           wisdom = COALESCE($11, wisdom),
           charisma = COALESCE($12, charisma),
           armor_class = COALESCE($13, armor_class),
           initiative = COALESCE($14, initiative),
           speed = COALESCE($15, speed),
           proficiency_bonus = COALESCE($16, proficiency_bonus),
           max_hp = COALESCE($17, max_hp),
           current_hp = COALESCE($18, current_hp),
           temporary_hp = COALESCE($19, temporary_hp),
           skills = COALESCE($20::jsonb, skills),
           attacks = COALESCE($21::jsonb, attacks),
           spells = COALESCE($22::jsonb, spells),
           equipment = COALESCE($23::jsonb, equipment),
           abilities = COALESCE($24::jsonb, abilities),
           traits = COALESCE($25, traits),
           ideals = COALESCE($26, ideals),
           bonds = COALESCE($27, bonds),
           flaws = COALESCE($28, flaws),
           appearance = COALESCE($29, appearance),
           backstory = COALESCE($30, backstory),
           allies_organizations = COALESCE($31, allies_organizations),
           treasures = COALESCE($32, treasures),
           features = COALESCE($33, features),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $34 AND user_id = $35
       RETURNING *`,
      [
        name,
        characterClass,
        race,
        level,
        background,
        alignment,
        strength,
        dexterity,
        constitution,
        intelligence,
        wisdom,
        charisma,
        armor_class,
        initiative,
        speed,
        proficiency_bonus,
        max_hp,
        current_hp,
        temporary_hp,
        skills ? JSON.stringify(skills) : null,
        attacks ? JSON.stringify(attacks) : null,
        spells ? JSON.stringify(spells) : null,
        equipment ? JSON.stringify(equipment) : null,
        abilities ? JSON.stringify(abilities) : null,
        traits,
        ideals,
        bonds,
        flaws,
        appearance,
        backstory,
        allies_organizations,
        treasures,
        features,
        req.params.id,
        req.user.userId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Персонаж не найден' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка обновления персонажа:', error);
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
    console.error('Ошибка удаления персонажа:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;