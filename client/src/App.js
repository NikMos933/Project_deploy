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
//import GamesPage from './pages/GamesPage';
//import SettingsPage from './pages/SettingsPage';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const { isAuthenticated } = useAuth();

  const renderPage = () => {
    // Неавторизованные страницы
    if (!isAuthenticated) {
      switch (currentPage) {
        case 'login':
          return <LoginPage onNavigate={setCurrentPage} />;
        case 'register':
          return <RegisterPage onNavigate={setCurrentPage} />;
        default:
          return <LoginPage onNavigate={setCurrentPage} />;
      }
    }

    // Авторизованные страницы
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'builder':
        return <CharacterBuilderPage onNavigate={setCurrentPage} />;
      case 'characters':
        return <CharactersPage onNavigate={setCurrentPage} />;
      /*case 'games':
        return <GamesPage onNavigate={setCurrentPage} />;
      case 'settings':
        return <SettingsPage onNavigate={setCurrentPage} />;
      */
        default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="app">
      {isAuthenticated && <Header />}
      {isAuthenticated && <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />}
      
      <main className="app-main">
        {renderPage()}
      </main>
      
      {isAuthenticated && <Footer />}
    </div>
  );
}

export default App;