import React from 'react';
import './HomePage.css';
import { useAuth } from '../hooks/useAuth';

function HomePage({ onNavigate }) {
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    onNavigate('login');  // Перейти на логин
  };

  return (
    <div className="home-page">
      <div className="hero">
        <h2>Добро пожаловать в D&D Онлайн Платформу!</h2>
        <p>Создавайте персонажей, проводите игры в режиме онлайн с друзьями.</p>
        
        <div className="hero-buttons">
          <button 
            className="btn btn-primary"
            onClick={() => onNavigate('builder')}
          >
            ⚔️ Создать персонажа
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => onNavigate('characters')}
          >
            📜 Мои персонажи
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => onNavigate('games')}
          >
            🎲 Начать игру
          </button>
        </div>
      </div>

      <div className="features">
        <div className="feature-card">
          <h3>✨ Создание персонажей</h3>
          <p>Детальная система создания персонажей по правилам D&D 5е</p>
        </div>
        <div className="feature-card">
          <h3>🎲 Онлайн игры</h3>
          <p>Проводите игровые сессии с друзьями в реальном времени</p>
        </div>
        <div className="feature-card">
          <h3>💾 Сохранение</h3>
          <p>Сохраняйте персонажей и продолжайте игру когда угодно</p>
        </div>
      </div>
      <button onClick={handleLogout} className="btn btn-danger">
        <p>Выход</p>
      </button>
    </div>
  );
}

export default HomePage;