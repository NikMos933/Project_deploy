import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPanel from './components/ChatPanel/ChatPanel';
import SinglePageBuilder from './pages/CharacterBuilder/SinglePageBuilder';
import './App.css';

const getServerURL = () => {
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:5000';
  }
  return `http://${window.location.hostname}:5000`;
};

function AppContent() {
  const [currentView, setCurrentView] = useState(() => {
    const savedView = localStorage.getItem('currentView');
    return savedView || 'login';
  });
  const [characters, setCharacters] = useState([]);
  const [editingCharacter, setEditingCharacter] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [showCreateSession, setShowCreateSession] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [sessionError, setSessionError] = useState('');
  const [currentSession, setCurrentSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();

  const SERVER_URL = getServerURL();

  const deleteSession = async (code) => {
    if (!window.confirm('Удалить комнату?')) return;
    try {
      const response = await fetch(`${SERVER_URL}/api/sessions/${code}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchSessions();
      } else {
        const data = await response.json();
        setSessionError(data.error || 'Ошибка удаления');
      }
    } catch (err) {
      setSessionError('Ошибка удаления');
    }
  };

  useEffect(() => {
    localStorage.setItem('currentView', currentView);
    const savedCharacters = localStorage.getItem('characters');
    if (savedCharacters) {
      setCharacters(JSON.parse(savedCharacters));
    }
  }, [currentView]);

  useEffect(() => {
    if (user && token) {
      fetchSessions();
    }
  }, [user, token]);

  useEffect(() => {
    const checkURLSession = async () => {
      const path = window.location.pathname;
      const match = path.match(/^\/session\/([A-Z0-9]+)$/);
      if (match && user && token && !currentSession) {
        const code = match[1];
        try {
          const response = await fetch(`${SERVER_URL}/api/sessions/${code}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const session = await response.json();
            setCurrentSession(session);
            setCurrentView('game-room');
          }
        } catch (err) {
          console.error('Failed to load session from URL:', err);
        }
      }
    };
    checkURLSession();
  }, [user, token, currentSession]);

  const fetchSessions = async () => {
    console.log('Fetching sessions from:', `${SERVER_URL}/api/sessions`);
    try {
      const response = await fetch(`${SERVER_URL}/api/sessions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log('Response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('Sessions data:', data);
        setSessions(data);
      } else {
        console.error('Failed to fetch sessions');
      }
    } catch (err) {
      console.error('Error fetching sessions:', err);
    } finally {
      setLoading(false);
    }
  };

  const createSession = async () => {
    const name = newSessionName.trim();
    if (!name) {
      setSessionError('Введите название');
      return;
    }
    if (name.length < 2) {
      setSessionError('Название должно содержать минимум 2 символа');
      return;
    }
    if (name.length > 100) {
      setSessionError('Название должно содержать максимум 100 символов');
      return;
    }
    try {
      const response = await fetch(`${SERVER_URL}/api/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name })
      });
      if (response.ok) {
        const session = await response.json();
        setCurrentSession(session);
        setCurrentView('game-room');
        setShowCreateSession(false);
        setNewSessionName('');
        fetchSessions();
      } else {
        const data = await response.json();
        setSessionError(data.error || 'Ошибка создания');
      }
    } catch (err) {
      setSessionError('Ошибка создания');
    }
  };

  const joinSession = async (code) => {
    if (!code.trim()) {
      setSessionError('Введите код');
      return;
    }
    try {
      const response = await fetch(`${SERVER_URL}/api/sessions/${code}/join`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const session = await response.json();
        setCurrentSession(session);
        setCurrentView('game-room');
        navigate(`/session/${code}`);
      } else {
        setSessionError('Комната не найдена');
      }
    } catch (err) {
      setSessionError('Ошибка присоединения');
    }
  };

  if (!user) {
    if (currentView === 'register') {
      return <RegisterPage onNavigate={setCurrentView} />;
    }
    return <LoginPage onNavigate={setCurrentView} />;
  }

  if (currentView === 'game-room' && currentSession) {
    const GameRoom = require('./pages/GameRoom').default;
    return (
      <GameRoom 
        session={currentSession} 
        onLeave={() => {
          setCurrentSession(null);
          setCurrentView('home');
          navigate('/');
          fetchSessions();
        }} 
      />
    );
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
            
            <div className="games-section">
              <div className="section-header">
                <h3>🎲 Игровые столы</h3>
                <button onClick={() => setShowCreateSession(true)} className="btn btn-primary">
                  ➕ Создать
                </button>
              </div>

              {showCreateSession && (
                <div className="create-form">
                  <input
                    type="text"
                    placeholder="Название стола"
                    value={newSessionName}
                    onChange={(e) => setNewSessionName(e.target.value)}
                  />
                  <div className="form-actions">
                    <button onClick={createSession} className="btn btn-primary">Создать</button>
                    <button onClick={() => setShowCreateSession(false)} className="btn btn-secondary">Отмена</button>
                  </div>
                </div>
              )}

              <div className="join-form">
                <input
                  type="text"
                  placeholder="Код комнаты"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                />
                <button onClick={() => joinSession(joinCode)} className="btn btn-primary">Войти</button>
              </div>

              {sessionError && <div className="error-message">{sessionError}</div>}

              {loading ? (
                <p>Загрузка...</p>
              ) : sessions.length === 0 ? (
                <p>Нет активных столов</p>
              ) : (
                <div className="games-list">
                  {sessions.map((session) => (
                    <div key={session.id} className="game-card">
                      <div className="game-info">
                        <h4>{session.name}</h4>
                        <span className="game-code">{session.code}</span>
                      </div>
<div className="game-meta">
                        GM: {session.gm_name} • 👥 {session.player_count || 0}
                      </div>
                      <div className="game-actions">
                        <button onClick={() => joinSession(session.code)} className="btn btn-small btn-primary">
                          Войти
                        </button>
                        {user?.id === session.gm_id && (
                          <button onClick={() => deleteSession(session.code)} className="btn btn-small btn-danger">
                            Удалить
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppContent />} />
          <Route path="/session/:code" element={<AppContent />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;