const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  /**
   * Создание нового пользователя
   */
  static async create(username, password) {
    try {
      console.log('🔐 User.create() вызван с:', { username, password: '***' });

      // Валидация
      if (!username || typeof username !== 'string') {
        throw new Error('Username должен быть строкой');
      }

      if (!password || typeof password !== 'string') {
        throw new Error('Пароль должен быть строкой');
      }

      console.log('✓ Параметры валидны');
      console.log('🔐 Хеширую пароль...');

      // Хеширование пароля
      const hashedPassword = await bcrypt.hash(password, 10);
      console.log('✓ Пароль захеширован');

      console.log('💾 Вставляю в БД:', { username, hashedPassword: hashedPassword.substring(0, 20) + '...' });

      const result = await pool.query(
        'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username, created_at',
        [username, hashedPassword]
      );

      console.log('✓ Пользователь создан в БД:', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Ошибка в User.create():', error.message);
      throw new Error(`Ошибка при создании пользователя: ${error.message}`);
    }
  }

  /**
   * Поиск пользователя по username
   */
  static async findByUsername(username) {
    try {
      console.log('🔍 Ищу пользователя по username:', username);

      if (!username) {
        throw new Error('Username не может быть пустым');
      }

      const result = await pool.query(
        'SELECT * FROM users WHERE username = $1',
        [username]
      );

      console.log('✓ Результат поиска:', result.rows[0] ? 'найден' : 'не найден');
      return result.rows[0] || null;
    } catch (error) {
      console.error('❌ Ошибка в findByUsername():', error.message);
      throw new Error(`Ошибка при поиске пользователя: ${error.message}`);
    }
  }

  /**
   * Поиск пользователя по ID
   */
  static async findById(id) {
    try {
      if (!id) {
        throw new Error('ID не может быть пустым');
      }

      const result = await pool.query(
        'SELECT id, username, created_at FROM users WHERE id = $1',
        [id]
      );

      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Ошибка при поиске пользователя: ${error.message}`);
    }
  }

  /**
   * Проверка пароля
   */
  static async verifyPassword(username, password) {
    try {
      console.log('🔐 Проверяю пароль для:', username);

      // Валидация
      if (!username) {
        throw new Error('Username не может быть пустым');
      }

      if (!password || typeof password !== 'string') {
        throw new Error('Пароль должен быть строкой');
      }

      // Поиск пользователя
      const user = await this.findByUsername(username);

      if (!user) {
        console.log('❌ Пользователь не найден');
        return null;
      }

      console.log('✓ Пользователь найден, проверяю пароль...');

      // Проверка пароля
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);

      if (!isPasswordValid) {
        console.log('❌ Пароль неверный');
        return null;
      }

      console.log('✓ Пароль верный');

      return {
        id: user.id,
        username: user.username,
        created_at: user.created_at
      };
    } catch (error) {
      console.error('❌ Ошибка в verifyPassword():', error.message);
      throw new Error(`Ошибка при проверке пароля: ${error.message}`);
    }
  }

  /**
   * Получить персонажей пользователя
   */
  static async getCharacters(userId) {
    try {
      if (!userId) {
        throw new Error('User ID не может быть пустым');
      }

      const result = await pool.query(
        'SELECT * FROM characters WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );

      return result.rows;
    } catch (error) {
      throw new Error(`Ошибка при получении персонажей: ${error.message}`);
    }
  }

  /**
   * Получить список всех usernames
   */
  static async getAllUsernames() {
    try {
      const result = await pool.query(
        'SELECT username FROM users ORDER BY username'
      );
      return result.rows;
    } catch (error) {
      throw new Error(`Ошибка при получении пользователей: ${error.message}`);
    }
  }
}

module.exports = User;