import React, { useState, useEffect } from 'react';
import './CharactersPage.css';

function CharactersPage({ onNavigate }) {
  const [characters, setCharacters] = useState([]);

  useEffect(() => {
    // Позже загружайте персонажей с API
  }, []);

  return (
    <div className="characters-page">
      <h2>Мои персонажи</h2>
      <div className="characters-list">
        {characters.length === 0 ? (
          <div className="empty-state">
            <p>У вас нет персонажей</p>
            <button 
              className="btn btn-primary"
              onClick={() => onNavigate('builder')}
            >
              Создать первого
            </button>
          </div>
        ) : (
          characters.map(char => (
            <div key={char.id} className="character-card">
              <h3>{char.name}</h3>
              <p>{char.class} - Уровень {char.level}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CharactersPage;