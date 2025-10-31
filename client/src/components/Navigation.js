import React from 'react';
import './Navigation.css';

function Navigation({ currentPage, onNavigate }) {
  const menuItems = [
    { id: 'home', label: 'Главная', icon: '🏠' },
    { id: 'characters', label: 'Персонажи', icon: '⚔️' },
    { id: 'builder', label: 'Создать персонажа', icon: '✨' },
    { id: 'games', label: 'Игры', icon: '🎲' },
    { id: 'settings', label: 'Настройки', icon: '⚙️' }
  ];

  return (
    <nav className="app-navigation">
      <ul className="nav-menu">
        {menuItems.map(item => (
          <li key={item.id}>
            <button
              className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navigation;