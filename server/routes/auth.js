const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authenticateToken = require('../middleware/auth');
require('dotenv').config();

const router = express.Router();
const SECRET = process.env.JWT_SECRET;

/**
 * POST /api/auth/register
 * Регистрация нового пользователя (только username и пароль)
 */
router.post('/register', async (req, res) => {
  try {
    console.log('\n=== ПОПЫТКА РЕГИСТРАЦИИ ===');
    console.log('body:', req.body);
    const { username, password, passwordConfirm } = req.body;
    console.log('Параметры:');
    console.log('  username:', username);
    console.log('  password:', password ? 'передан' : 'НЕ передан');
    console.log('  passwordConfirm:', passwordConfirm ? 'передан' : 'НЕ передан');

    // Валидация
    if (!username || !password || !passwordConfirm) {
      console.log('❌ Ошибка: Отсутствуют обязательные поля');
      return res.status(400).json({ message: 'Все поля обязательны' });
    }

    console.log('✓ Валидация пройдена');

    if (password !== passwordConfirm) {
      console.log('❌ Ошибка: Пароли не совпадают');
      return res.status(400).json({ message: 'Пароли не совпадают' });
    }

    if (password.length < 6) {
      console.log('❌ Ошибка: Пароль слишком короткий');
      return res.status(400).json({ message: 'Пароль должен быть минимум 6 символов' });
    }

    if (username.length < 3) {
      console.log('❌ Ошибка: Username слишком короткий');
      return res.status(400).json({ message: 'Username должен быть минимум 3 символа' });
    }

    console.log('✓ Все проверки прошли');
    console.log('🔍 Ищу существующего пользователя...');

    // Проверка существования пользователя
    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      console.log('❌ Ошибка: Username уже существует');
      return res.status(409).json({ message: 'Username уже существует' });
    }

    console.log('✓ Username уникален');
    console.log('🔐 Создаю пользователя...');

    // Создание пользователя
    const user = await User.create(username, password);
    console.log('✓ Пользователь создан:', user);

    // Генерирование токена
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      SECRET,
      { expiresIn: '7d' }
    );
    console.log('✓ Токен создан');
    console.log('=== РЕГИСТРАЦИЯ УСПЕШНА ===\n');

    res.status(201).json({
      message: 'Пользователь успешно зарегистрирован',
      token,
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (error) {
    console.error('\n❌ ❌ ❌ ОШИБКА РЕГИСТРАЦИИ ❌ ❌ ❌');
    console.error('Сообщение:', error.message);
    console.error('Stack:', error.stack);
    console.error('=================================\n');
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/auth/login
 * Вход пользователя
 */
router.post('/login', async (req, res) => {
  try {
    console.log('\n=== ПОПЫТКА ЛОГИНА ===');
    const { username, password } = req.body;

    // Валидация
    if (!username || !password) {
      return res.status(400).json({ message: 'Username и пароль обязательны' });
    }

    console.log('🔐 Проверяю пароль...');

    // Проверка пароля
    const user = await User.verifyPassword(username, password);
    if (!user) {
      console.log('❌ Неверный username или пароль');
      return res.status(401).json({ message: 'Неверный username или пароль' });
    }

    console.log('✓ Пароль верный');

    // Генерирование токена
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      SECRET,
      { expiresIn: '7d' }
    );
    console.log('✓ Логин успешен\n');

    res.json({
      message: 'Вход успешен',
      token,
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (error) {
    console.error('❌ ОШИБКА ЛОГИНА:', error.message);
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/auth/verify
 * ✅ НОВЫЙ РОУТ - Проверка токена и восстановление сессии
 */
router.get('/verify', authenticateToken, async (req, res) => {
  try {
    console.log('\n=== ПРОВЕРКА ТОКЕНА ===');
    const userId = req.user.userId; // Из JWT токена через middleware

    console.log('🔍 Ищу пользователя с ID:', userId);
    
    const user = await User.findById(userId);
    
    if (!user) {
      console.log('❌ Пользователь не найден');
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    console.log('✓ Токен валиден, пользователь:', user.username);
    console.log('=== ПРОВЕРКА УСПЕШНА ===\n');

    res.json({ 
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (error) {
    console.error('❌ ОШИБКА ПРОВЕРКИ ТОКЕНА:', error.message);
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/auth/me
 * Получить текущего пользователя
 */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/auth/logout
 * Выход пользователя
 */
router.post('/logout', authenticateToken, (req, res) => {
  res.json({ message: 'Вы вышли из аккаунта' });
});

/**
 * GET /api/auth/users
 * Получить список всех пользователей
 */
router.get('/users', authenticateToken, async (req, res) => {
  try {
    const users = await User.getAllUsernames();
    const currentUsername = req.user.username;
    const filteredUsers = users.filter(u => u.username !== currentUsername);
    res.json({ users: filteredUsers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;