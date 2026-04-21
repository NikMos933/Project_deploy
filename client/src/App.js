// App.js - Main D&D Application
import './App.css';

import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPanel from './components/ChatPanel/ChatPanel';
import SinglePageBuilder from './pages/CharacterBuilder/SinglePageBuilder';

function AppContent() {
  const [currentView, setCurrentView] = useState(() => {
    const savedView = localStorage.getItem('currentView');
    return savedView || 'home';
  });
  const [characters, setCharacters] = useState([]);
  const [editingCharacter, setEditingCharacter] = useState(null);
  const { user, logout } = useAuth();

  useEffect(() => {
    localStorage.setItem('currentView', currentView);
    const savedCharacters = localStorage.getItem('characters');
    if (savedCharacters) {
      setCharacters(JSON.parse(savedCharacters));
    }
  }, [currentView]);

  if (!user) {
    if (currentView === 'register') {
      return <RegisterPage onNavigate={setCurrentView} />;
    }
    return <LoginPage onNavigate={setCurrentView} />;
  }

  return (
    <div className="app">
      <nav className="main-nav">
        <div className="nav-container">
          <div className="nav-brand">
            <h1>🎲 D&D Platform</h1>
          </div>
          <div className="nav-menu">
            <button onClick={() => setCurrentView('home')} className={`nav-btn ${currentView === 'home' ? 'active' : ''}`}>
              🏠 Главная
            </button>
            
            <ChatPanel />
            <button onClick={logout} className="nav-btn nav-btn-logout">
              🚪 Выйти
            </button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        {currentView === 'home' && (
          <div className="home-page">
            <div className="welcome-section">
              <h2>Добро пожаловать, {user.username}! 👋</h2>
              <p>Управляйте своими персонажами D&D</p>
            </div>
            
            <div className="characters-section">
              <div className="section-header">
                <h3>Мои персонажи</h3>
                <button onClick={() => setCurrentView('new-builder')} className="btn btn-primary">
                  ➕ Создать
                </button>
              </div>

              {characters.length === 0 ? (
                <div className="empty-state">
                  <p>У вас нет персонажей. Создайте первого!</p>
                  <button onClick={() => setCurrentView('new-builder')} className="btn btn-primary">
                    ➕ Создать персонажа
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
                      <div className="character-actions">
                        <button 
                          className="btn btn-small btn-primary"
                          onClick={() => {
                            setEditingCharacter(char);
                            setCurrentView('new-builder');
                          }}
                        >
                          ✏️ Редактировать
                        </button>
                        <button 
                          className="btn btn-small btn-danger"
                          onClick={() => {
                            if (window.confirm(`Удалить персонажа ${char.name}?`)) {
                              const updated = characters.filter(c => c.id !== char.id);
                              localStorage.setItem('characters', JSON.stringify(updated));
                              setCharacters(updated);
                            }
                          }}
                        >
                          🗑️ Удалить
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {currentView === 'new-builder' && (
          <SinglePageBuilder 
            onNavigate={(view) => {
              setEditingCharacter(null);
              setCurrentView(view);
            }}
            editCharacter={editingCharacter}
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