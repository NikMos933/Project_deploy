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

  // ✅ ГЛАВНЫЙ useEffect - при старте приложения
  useEffect(() => {
    console.log('🔄 AuthContext загружается...');
    
    const savedToken = localStorage.getItem('token');
    console.log('Токен в localStorage:', savedToken ? 'есть' : 'нет');
    
    if (savedToken) {
      console.log('✓ Токен найден, используем его');
      setToken(savedToken);
    }
    
    console.log('✓ AuthContext готов');
    setLoading(false);
  }, []);

  const register = async (username, password, passwordConfirm) => {
    setLoading(true);
    setError(null);

    try {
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

      if (!response.ok) {
        throw new Error(data.error || 'Ошибка при регистрации');
      }

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${SERVER_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ошибка при входе');
      }

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log('🚪 Выход из аккаунта');
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      error,
      register,
      login,
      logout,
      isAuthenticated: !!token
    }}>
      {children}
    </AuthContext.Provider>
  );
};