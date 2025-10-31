import React, { useState } from 'react';
import './styles/colors.css';
import './styles/globals.css';
import './App.css';

import Header from './components/Header';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import { useAuth } from './hooks/useAuth';

// Страницы
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CharacterBuilderPage from './pages/CharacterBuilder/CharacterBuilder';
import CharactersPage from './pages/CharactersPage';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [selectedCharacter, setSelectedCharacter] = useState(null); // ← ДОБАВЬТЕ!
  const { isAuthenticated } = useAuth();

  // ✅ ПРАВИЛЬНАЯ функция навигации
  const handleNavigate = (page, character = null) => {
    if (character) {
      setSelectedCharacter(character); // ← СОХРАНИТЕ персонажа
      console.log('📦 Персонаж выбран:', character.name);
    }
    setCurrentPage(page);
  };

  const renderPage = () => {
    // Неавторизованные страницы
    if (!isAuthenticated) {
      switch (currentPage) {
        case 'login':
          return <LoginPage onNavigate={handleNavigate} />;
        case 'register':
          return <RegisterPage onNavigate={handleNavigate} />;
        default:
          return <LoginPage onNavigate={handleNavigate} />;
      }
    }

    // Авторизованные страницы
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'builder':
        return (
          <CharacterBuilderPage 
            onNavigate={handleNavigate}
            initialCharacter={selectedCharacter} // ← ПЕРЕДАЙТЕ персонажа!
          />
        );
      case 'characters':
        return <CharactersPage onNavigate={handleNavigate} />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="app">
      {isAuthenticated && <Header />}
      {isAuthenticated && <Navigation currentPage={currentPage} onNavigate={handleNavigate} />}
      
      <main className="app-main">
        {renderPage()}
      </main>
      
      {isAuthenticated && <Footer />}
    </div>
  );
}

export default App;