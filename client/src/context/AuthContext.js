import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

const getServerURL = () => {
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:5000';
  }
  return `http://${window.location.hostname}:5000`;
};

const SERVER_URL = getServerURL();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ ГЛАВНЫЙ useEffect - проверка токена при загрузке
  useEffect(() => {
    console.log('🔄 AuthContext загружается...');
    const savedToken = localStorage.getItem('token');
    console.log('Токен в localStorage:', savedToken ? 'есть' : 'нет');

    if (savedToken) {
      console.log('✓ Токен найден, проверяем валидность...');
      setToken(savedToken);
      verifyToken(savedToken);
    } else {
      console.log('✗ Токен отсутствует');
      setLoading(false);
    }
  }, []);

  // ✅ ПРОВЕРКА ТОКЕНА НА СЕРВЕРЕ
  const verifyToken = async (token) => {
    try {
      const response = await fetch(`${SERVER_URL}/api/auth/verify`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✓ Токен валиден, пользователь восстановлен:', data.user.username);
        setUser(data.user);
      } else {
        console.log('✗ Токен невалиден, удаляем');
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      }
    } catch (error) {
      console.error('Ошибка проверки токена:', error);
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Регистрация
  const register = async (username, password, passwordConfirm) => {
    setLoading(true);
    setError(null);

    try {
      console.log('📝 Попытка регистрации:', username);

      const response = await fetch(`${SERVER_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          password,
          passwordConfirm
        })
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✓ Регистрация успешна');
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        setLoading(false);
        return true;
      } else {
        console.log('✗ Ошибка регистрации:', data.message);
        setError(data.message);
        setLoading(false);
        return false;
      }
    } catch (err) {
      console.error('Ошибка регистрации:', err);
      setError('Ошибка соединения с сервером');
      setLoading(false);
      return false;
    }
  };

  // Вход
  const login = async (username, password) => {
    setLoading(true);
    setError(null);

    try {
      console.log('🔐 Попытка входа:', username);

      const response = await fetch(`${SERVER_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          password
        })
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✓ Вход успешен');
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        setLoading(false);
        return true;
      } else {
        console.log('✗ Ошибка входа:', data.message);
        setError(data.message);
        setLoading(false);
        return false;
      }
    } catch (err) {
      console.error('Ошибка входа:', err);
      setError('Ошибка соединения с сервером');
      setLoading(false);
      return false;
    }
  };

  // Выход
  const logout = () => {
    console.log('🚪 Выход из системы');
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    error,
    register,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};