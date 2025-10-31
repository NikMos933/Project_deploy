import React, { useState, useEffect } from 'react';
import './CharactersPage.css';

function CharactersPage({ onNavigate }) {
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Загрузите персонажей с сервера при открытии страницы
  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    try {
      const response = await fetch('/api/characters', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) throw new Error('Ошибка загрузки персонажей');

      const data = await response.json();
      setCharacters(data);
    } catch (error) {
      console.error('Ошибка:', error);
      alert('Ошибка при загрузке персонажей');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCharacter = async (id) => {
    if (!window.confirm('Вы уверены? Персонаж будет удалён навсегда!')) {
      return;
    }

    try {
      const response = await fetch(`/api/characters/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) throw new Error('Ошибка удаления');

      setCharacters(prev => prev.filter(char => char.id !== id));
      alert('✓ Персонаж удалён');
    } catch (error) {
      alert('Ошибка при удалении: ' + error.message);
    }
  };

  const handleEditCharacter = (character) => {
    // Передайте персонажа в builder
    onNavigate('builder', character);
  };

  return (
    <div className="characters-page">
      <div className="characters-header">
        <h2>⚔️ Мои персонажи</h2>
        <button 
          className="btn btn-primary"
          onClick={() => onNavigate('builder')}
        >
          ➕ Создать нового
        </button>
      </div>

      {loading ? (
        <div className="loading">Загрузка...</div>
      ) : characters.length === 0 ? (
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
        <div className="characters-list">
          {characters.map(char => (
            <div key={char.id} className="character-card">
              <div className="card-header">
                <h3>{char.name}</h3>
                <span className="badge">{char.class}</span>
              </div>
              
              <div className="card-body">
                <p><strong>Раса:</strong> {char.race}</p>
                <p><strong>Уровень:</strong> {char.level}</p>
              </div>

              <div className="card-footer">
                <button 
                  className="btn btn-secondary"
                  onClick={() => handleEditCharacter(char)}
                >
                  ✏️ Редактировать
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => handleDeleteCharacter(char.id)}
                >
                  🗑️ Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CharactersPage;