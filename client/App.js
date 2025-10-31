import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import './App.css';

const socket = io('http://localhost:5000');

function App() {
  const [characters, setCharacters] = useState([]);
  const [characterName, setCharacterName] = useState('');
  const [characterClass, setCharacterClass] = useState('Воин');
  const [selectedCharacter, setSelectedCharacter] = useState(null);

  useEffect(() => {
    // Загрузить персонажей при загрузке приложения
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    try {
      const response = await axios.get('/api/characters');
      setCharacters(response.data);
    } catch (error) {
      console.error('Ошибка при загрузке персонажей:', error);
    }
  };

  const addCharacter = async (e) => {
    e.preventDefault();
    if (!characterName.trim()) {
      alert('Введите имя персонажа');
      return;
    }

    try {
      const response = await axios.post('/api/characters', {
        name: characterName,
        class: characterClass,
        level: 1,
        hp: 10
      });
      setCharacters([...characters, response.data]);
      setCharacterName('');
    } catch (error) {
      console.error('Ошибка при создании персонажа:', error);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>D&D Онлайн Платформа</h1>
      </header>

      <main>
        <section className="create-character">
          <h2>Создать нового персонажа</h2>
          <form onSubmit={addCharacter}>
            <input
              type="text"
              placeholder="Имя персонажа"
              value={characterName}
              onChange={(e) => setCharacterName(e.target.value)}
            />
            <select 
              value={characterClass} 
              onChange={(e) => setCharacterClass(e.target.value)}
            >
              <option>Воин</option>
              <option>Маг</option>
              <option>Вор</option>
              <option>Жрец</option>
              <option>Рейнджер</option>
            </select>
            <button type="submit">Создать персонажа</button>
          </form>
        </section>

        <section className="characters-list">
          <h2>Мои персонажи</h2>
          {characters.length === 0 ? (
            <p>У вас нет персонажей. Создайте первого!</p>
          ) : (
            <ul>
              {characters.map((char) => (
                <li key={char.id}>
                  <strong>{char.name}</strong> — {char.class} (Уровень {char.level})
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;