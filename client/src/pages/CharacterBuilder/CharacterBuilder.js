import React, { useState } from 'react';
import './CharacterBuilder.css';
import './tabs/styles/mainSheet.css';
import './tabs/styles/spells.css';
import './tabs/styles/description.css';
import './sections/styles/components.css';

// Табы
import MainSheetTab from './tabs/MainSheetTab';
import SpellsTab from './tabs/SpellsTab';
import DescriptionTab from './tabs/DescriptionTab';

// Утилиты
import { 
  defaultCharacter, 
  getProficiencyBonus 
} from './utils/characterDefaults';
import { 
  downloadCharacterJSON, 
  loadCharacterJSON, 
  validateCharacter,
  logAction
} from './utils/helpers';

function CharacterBuilderPage({ onNavigate }) {
  const [character, setCharacter] = useState(defaultCharacter);
  const [activeTab, setActiveTab] = useState('main');
  const [savedMessage, setSavedMessage] = useState('');
  const [errors, setErrors] = useState([]);

  // === ОБЩИЕ ОБРАБОТЧИКИ ===

  /**
   * Обработчик изменения текстовых полей
   */
  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    
    let finalValue = value;
    if (type === 'number') {
      finalValue = parseInt(value) || 0;
    }

    // Обновление бонуса владения при изменении уровня
    if (name === 'level') {
      const newLevel = parseInt(value) || 1;
      const newBonus = getProficiencyBonus(newLevel);
      
      setCharacter(prev => ({
        ...prev,
        [name]: newLevel,
        proficiencyBonus: newBonus
      }));
      
      logAction('Уровень изменен', { level: newLevel, bonus: newBonus });
      return;
    }

    setCharacter(prev => ({
      ...prev,
      [name]: finalValue
    }));

    logAction(`Изменено поле: ${name}`, { value: finalValue });
  };

  // === ОБРАБОТЧИКИ НАВЫКОВ ===

  /**
   * Обработчик изменения навыков
   */
  const handleSkillChange = (skillKey, field, value) => {
    setCharacter(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        [skillKey]: {
          ...prev.skills[skillKey],
          [field]: field === 'proficient' 
            ? !prev.skills[skillKey].proficient 
            : parseInt(value) || 0
        }
      }
    }));

    logAction(`Навык изменен: ${skillKey}`, { field, value });
  };

  // === ОБРАБОТЧИКИ АТАК ===

  /**
   * Обработчик изменения атак
   */
  const handleAttackChange = (index, field, value) => {
    const newAttacks = [...character.attacks];
    newAttacks[index][field] = value;
    setCharacter(prev => ({ ...prev, attacks: newAttacks }));
  };

  const addAttack = () => {
    setCharacter(prev => ({
      ...prev,
      attacks: [...prev.attacks, { name: '', bonus: '', damage: '', type: '' }]
    }));
    logAction('Атака добавлена');
  };

  const removeAttack = (index) => {
    setCharacter(prev => ({
      ...prev,
      attacks: prev.attacks.filter((_, i) => i !== index)
    }));
    logAction('Атака удалена', { index });
  };

  // === ОБРАБОТЧИКИ СНАРЯЖЕНИЯ ===

  /**
   * Обработчик изменения снаряжения
   */
  const handleEquipmentChange = (index, field, value) => {
    const newEquipment = [...character.equipment];
    newEquipment[index][field] = value;
    setCharacter(prev => ({ ...prev, equipment: newEquipment }));
  };

  const addEquipment = () => {
    setCharacter(prev => ({
      ...prev,
      equipment: [...prev.equipment, { name: '', quantity: '', weight: '' }]
    }));
    logAction('Предмет добавлен');
  };

  const removeEquipment = (index) => {
    setCharacter(prev => ({
      ...prev,
      equipment: prev.equipment.filter((_, i) => i !== index)
    }));
    logAction('Предмет удален', { index });
  };

  // === ОБРАБОТЧИКИ ЗАКЛИНАНИЙ ===

  /**
   * Обработчик изменения заклинаний
   */
  const handleSpellChange = (index, field, value) => {
    const newSpells = [...character.spells];
    newSpells[index][field] = value;
    setCharacter(prev => ({ ...prev, spells: newSpells }));
  };

  const addSpell = () => {
    setCharacter(prev => ({
      ...prev,
      spells: [...prev.spells, { name: '', level: '', school: '', prepared: false }]
    }));
    logAction('Заклинание добавлено');
  };

  const removeSpell = (index) => {
    setCharacter(prev => ({
      ...prev,
      spells: prev.spells.filter((_, i) => i !== index)
    }));
    logAction('Заклинание удалено', { index });
  };

  // === СОХРАНЕНИЕ И ЗАГРУЗКА ===

  /**
   * Сохранение персонажа в JSON
   */
  const handleSave = () => {
    const validation = validateCharacter(character);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      alert('Ошибки валидации:\n' + validation.errors.join('\n'));
      return;
    }

    setErrors([]);
    
    try {
      downloadCharacterJSON(character);
      setSavedMessage('✓ Персонаж сохранён!');
      logAction('Персонаж сохранен', { name: character.name });
      setTimeout(() => setSavedMessage(''), 3000);
    } catch (error) {
      alert('Ошибка при сохранении: ' + error.message);
      logAction('Ошибка при сохранении', { error: error.message });
    }
  };

  /**
   * Загрузка персонажа из JSON
   */
  const handleLoad = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const loaded = await loadCharacterJSON(file);
        setCharacter(loaded);
        setErrors([]);
        setSavedMessage('✓ Персонаж загружен!');
        logAction('Персонаж загружен', { name: loaded.name });
        setTimeout(() => setSavedMessage(''), 3000);
      } catch (error) {
        alert('Ошибка при загрузке: ' + error.message);
        logAction('Ошибка при загрузке', { error: error.message });
      }
    }
  };

  /**
   * Сброс формы
   */
  const handleReset = () => {
    if (window.confirm('Вы уверены? Все данные будут удалены.')) {
      setCharacter(defaultCharacter);
      setErrors([]);
      logAction('Форма сброшена');
    }
  };

  return (
    <div className="character-builder-page">
      {/* Заголовок */}
      <div className="builder-header">
        <div className="header-info">
          <h1>⚙️ Создание персонажа</h1>
          <div className="character-title">
            {character.name ? (
              <span>
                <strong>{character.name}</strong> — {character.class} {character.level} уровня ({character.race})
              </span>
            ) : (
              <span className="no-name">Введите имя персонажа</span>
            )}
          </div>
        </div>

        <div className="header-controls">
          <button onClick={handleSave} className="btn btn-primary" title="Сохранить персонажа">
            💾 Сохранить
          </button>
          
          <label className="btn btn-secondary" title="Загрузить персонажа из файла">
            📂 Загрузить
            <input
              type="file"
              accept=".json"
              onChange={handleLoad}
              style={{ display: 'none' }}
            />
          </label>
          
          <button onClick={handleReset} className="btn btn-danger" title="Сбросить форму">
            🔄 Сбросить
          </button>
        </div>

        {savedMessage && <div className="save-message">{savedMessage}</div>}
        {errors.length > 0 && (
          <div className="error-message">
            <strong>Ошибки:</strong>
            <ul>
              {errors.map((error, idx) => <li key={idx}>{error}</li>)}
            </ul>
          </div>
        )}
      </div>

      {/* Табы */}
      <div className="tabs-container">
        <div className="tabs-header">
          <button
            className={`tab-button ${activeTab === 'main' ? 'active' : ''}`}
            onClick={() => setActiveTab('main')}
          >
            📋 Основной лист
          </button>
          <button
            className={`tab-button ${activeTab === 'spells' ? 'active' : ''}`}
            onClick={() => setActiveTab('spells')}
          >
            📚 Заклинания
          </button>
          <button
            className={`tab-button ${activeTab === 'description' ? 'active' : ''}`}
            onClick={() => setActiveTab('description')}
          >
            📜 Описание
          </button>
        </div>

        {/* Содержимое табов */}
        <div className="tabs-content">
          {activeTab === 'main' && (
            <MainSheetTab
              character={character}
              onChange={handleInputChange}
              onSkillChange={handleSkillChange}
              onAttackChange={handleAttackChange}
              onAttackAdd={addAttack}
              onAttackRemove={removeAttack}
              onEquipmentChange={handleEquipmentChange}
              onEquipmentAdd={addEquipment}
              onEquipmentRemove={removeEquipment}
            />
          )}

          {activeTab === 'spells' && (
            <SpellsTab
              character={character}
              onChange={handleInputChange}
              onSpellChange={handleSpellChange}
              onSpellAdd={addSpell}
              onSpellRemove={removeSpell}
            />
          )}

          {activeTab === 'description' && (
            <DescriptionTab
              character={character}
              onChange={handleInputChange}
            />
          )}
        </div>
      </div>

      {/* Подвал */}
      <div className="builder-footer">
        <button onClick={() => onNavigate('characters')} className="btn btn-secondary">
          ← Вернуться к персонажам
        </button>
      </div>
    </div>
  );
}

export default CharacterBuilderPage;