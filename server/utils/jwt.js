const jwt = require('jsonwebtoken');
require('dotenv').config();

const SECRET = process.env.JWT_SECRET;
const EXPIRE = process.env.JWT_EXPIRE || '7d';

/**
 * Генерирование JWT токена
 */
export const generateToken = (userId, email) => {
  return jwt.sign(
    { userId, email },
    SECRET,
    { expiresIn: EXPIRE }
  );
};

/**
 * Проверка JWT токена
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, SECRET);
  } catch (error) {
    return null;
  }
};

/**
 * Декодирование JWT токена (без проверки подписи)
 */
export const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return null;
  }
};