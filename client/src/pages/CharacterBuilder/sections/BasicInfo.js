import React from 'react';
import { classes, races, alignments } from '../utils/characterDefaults';

function BasicInfo({ character, onChange }) {
  return (
    <section className="section basic-info">
      <h2>📋 Основные данные персонажа</h2>
      
      <div className="form-grid-2">
        <div className="form-group">
          <label>Имя персонажа *</label>
          <input
            type="text"
            name="name"
            value={character.name}
            onChange={onChange}
            placeholder="Имя"
            required
          />
        </div>

        <div className="form-group">
          <label>Уровень</label>
          <input
            type="number"
            name="level"
            value={character.level}
            onChange={onChange}
            min="1"
            max="20"
          />
        </div>

        <div className="form-group">
          <label>Класс *</label>
          <select name="class" value={character.class} onChange={onChange} required>
            {classes.map(cls => <option key={cls} value={cls}>{cls}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Раса *</label>
          <select name="race" value={character.race} onChange={onChange} required>
            {races.map(race => <option key={race} value={race}>{race}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Предыстория</label>
          <input
            type="text"
            name="background"
            value={character.background}
            onChange={onChange}
            placeholder="Деревенский герой..."
          />
        </div>

        <div className="form-group">
          <label>Мировоззрение</label>
          <select name="alignment" value={character.alignment} onChange={onChange}>
            {alignments.map(align => <option key={align} value={align}>{align}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Имя игрока</label>
          <input
            type="text"
            name="playerName"
            value={character.playerName}
            onChange={onChange}
            placeholder="Ваше имя"
          />
        </div>

        <div className="form-group">
          <label>Опыт</label>
          <input
            type="number"
            name="experiencePoints"
            value={character.experiencePoints}
            onChange={onChange}
            min="0"
          />
        </div>
      </div>
    </section>
  );
}

export default BasicInfo;