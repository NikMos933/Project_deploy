// App.js - Интегрированная версия с ChatPanel
import './App.css';

import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CharacterBuilder from './components/CharacterBuilder/CharacterBuilder';
import ChatPanel from './components/ChatPanel/ChatPanel'; // ← ДОБАВЛЕНО

function AppContent() {
  const [currentView, setCurrentView] = useState(() => {
    const savedView = localStorage.getItem('currentView');
    return savedView || 'home';
});
  const [characters, setCharacters] = useState([]);
  const { user, logout } = useAuth();

  // Загрузка персонажей из localStorage
  useEffect(() => {
    localStorage.setItem('currentView', currentView);
    const savedCharacters = localStorage.getItem('characters');
    if (savedCharacters) {
      setCharacters(JSON.parse(savedCharacters));
    }
  }, [currentView]);

  // Сохранение нового персонажа
  const handleCharacterSave = (character) => {
    const newCharacter = {
      ...character,
      id: Date.now(),
      createdAt: new Date().toISOString()
    };
    const updatedCharacters = [...characters, newCharacter];
    setCharacters(updatedCharacters);
    localStorage.setItem('characters', JSON.stringify(updatedCharacters));
    setCurrentView('home');
  };

  // Если пользователь не залогинен
  if (!user) {
    if (currentView === 'register') {
      return <RegisterPage onNavigate={setCurrentView} />;
    }
    return <LoginPage onNavigate={setCurrentView} />;
  }

  return (
    <div className="app">
      {/* НАВИГАЦИЯ */}
      <nav className="main-nav">
        <div className="nav-container">
          <div className="nav-brand">
            <h1>🎲 D&D Platform</h1>
          </div>

          <div className="nav-menu">
            <button 
              onClick={() => setCurrentView('home')}
              className={`nav-btn ${currentView === 'home' ? 'active' : ''}`}
            >
              🏠 Главная
            </button>
            
            <button 
              onClick={() => setCurrentView('create')}
              className={`nav-btn ${currentView === 'create' ? 'active' : ''}`}
            >
              ➕ Создать персонажа
            </button>

            {/* ✅ ИКОНКА ЧАТА - ИНТЕГРИРОВАНА В НАВИГАЦИЮ */}
            <ChatPanel />

            <button 
              onClick={logout}
              className="nav-btn nav-btn-logout"
            >
              🚪 Выйти
            </button>
          </div>
        </div>
      </nav>

      {/* ОСНОВНОЙ КОНТЕНТ */}
      <main className="main-content">
        {currentView === 'home' && (
          <div className="home-page">
            <div className="welcome-section">
              <h2>Добро пожаловать, {user.username}! 👋</h2>
              <p>Управляйте своими персонажами D&D</p>
            </div>
            
            {characters.length !== 0 ? (
                <div className="characters-section">
              <div className="section-header">
                <h3>Мои персонажи</h3>
                <button 
                  onClick={() => setCurrentView('create')}
                  className="btn btn-primary"
                >
                  ➕ Создать нового персонажа
                </button>
              </div>

              {characters.length === 0 ? (
                <div className="empty-state">
                  <p>У вас нет персонажей. Создайте первого!</p>
                  <button 
                    onClick={() => setCurrentView('create')}
                    className="btn btn-secondary"
                  >
                    Создать персонажа
                  </button>
                </div>
              ) : (
                <div className="characters-grid">
                  {characters.map((char) => (
                    <div key={char.id} className="character-card">
                      <h4>{char.name}</h4>
                      <p className="character-info">
                        {char.class} — Уровень {char.level}
                      </p>
                      <p className="character-race">{char.race}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
              ) : (
                <div className="characters-section">
              <div className="section-header">
                <h3>Мои персонажи</h3>
              </div>

              {characters.length === 0 ? (
                <div className="empty-state">
                  <p>У вас нет персонажей. Создайте первого!</p>
                  <button 
                    onClick={() => setCurrentView('create')}
                    className="btn btn-secondary"
                  >
                    Создать персонажа
                  </button>
                </div>
              ) : (
                <div className="characters-grid">
                  {characters.map((char) => (
                    <div key={char.id} className="character-card">
                      <h4>{char.name}</h4>
                      <p className="character-info">
                        {char.class} — Уровень {char.level}
                      </p>
                      <p className="character-race">{char.race}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
              )}
          </div>
        )}

        {currentView === 'create' && (
          <CharacterBuilder 
            onSave={handleCharacterSave}
            onCancel={() => setCurrentView('home')}
            onNavigate={setCurrentView}
          />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;