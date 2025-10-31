import React, { useState, useEffect } from 'react';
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

function CharacterBuilderPage({ onNavigate, initialCharacter }) {
  const [character, setCharacter] = useState(defaultCharacter);
  const [activeTab, setActiveTab] = useState('main');
  const [savedMessage, setSavedMessage] = useState('');
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
  const loadCharacterData = async () => {
    // 1. Сначала проверяем initialCharacter (из props)
    if (initialCharacter) {
      console.log('📦 Загружаю персонажа из props:', initialCharacter.name);
      
      setCharacter({
        id: initialCharacter.id,
        name: initialCharacter.name || '',
        class: initialCharacter.class || '',
        race: initialCharacter.race || '',
        level: initialCharacter.level || 1,
        background: initialCharacter.background || '',
        alignment: initialCharacter.alignment || '',
        
        // Характеристики
        strength: initialCharacter.strength || 10,
        dexterity: initialCharacter.dexterity || 10,
        constitution: initialCharacter.constitution || 10,
        intelligence: initialCharacter.intelligence || 10,
        wisdom: initialCharacter.wisdom || 10,
        charisma: initialCharacter.charisma || 10,
        
        // Боевые характеристики
        armorClass: initialCharacter.armor_class || 10,
        initiative: initialCharacter.initiative || 0,
        speed: initialCharacter.speed || 30,
        proficiencyBonus: initialCharacter.proficiency_bonus || 2,
        maxHp: initialCharacter.max_hp || 10,
        currentHp: initialCharacter.current_hp || 10,
        temporaryHp: initialCharacter.temporary_hp || 0,
        
        // Массивы и объекты
        skills: typeof initialCharacter.skills === 'string' 
          ? JSON.parse(initialCharacter.skills) 
          : (initialCharacter.skills || {}),
        attacks: typeof initialCharacter.attacks === 'string' 
          ? JSON.parse(initialCharacter.attacks) 
          : (initialCharacter.attacks || []),
        spells: typeof initialCharacter.spells === 'string' 
          ? JSON.parse(initialCharacter.spells) 
          : (initialCharacter.spells || []),
        equipment: typeof initialCharacter.equipment === 'string' 
          ? JSON.parse(initialCharacter.equipment) 
          : (initialCharacter.equipment || []),
        abilities: typeof initialCharacter.abilities === 'string' 
          ? JSON.parse(initialCharacter.abilities) 
          : (initialCharacter.abilities || []),
        
        // Описание
        traits: initialCharacter.traits || '',
        ideals: initialCharacter.ideals || '',
        bonds: initialCharacter.bonds || '',
        flaws: initialCharacter.flaws || '',
        appearance: initialCharacter.appearance || '',
        backstory: initialCharacter.backstory || '',
        alliesOrganizations: initialCharacter.allies_organizations || '',
        treasures: initialCharacter.treasures || '',
        features: initialCharacter.features || ''
      });
      
      setLoading(false);
      return; // ← ВАЖНО! Выходим отсюда
    }

    // 2. Если нет initialCharacter, проверяем URL параметры
    const params = new URLSearchParams(window.location.search);
    const characterId = params.get('id');

    if (characterId) {
      console.log('🔗 Загружаю персонажа из URL:', characterId);
      setLoading(true);
      try {
        const response = await fetch(`/api/characters/${characterId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (!response.ok) {
          throw new Error('Ошибка загрузки персонажа');
        }

        const data = await response.json();
        
        setCharacter({
          id: data.id,
          name: data.name || '',
          class: data.class || '',
          race: data.race || '',
          level: data.level || 1,
          background: data.background || '',
          alignment: data.alignment || '',
          
          // Характеристики
          strength: data.strength || 10,
          dexterity: data.dexterity || 10,
          constitution: data.constitution || 10,
          intelligence: data.intelligence || 10,
          wisdom: data.wisdom || 10,
          charisma: data.charisma || 10,
          
          // Боевые характеристики
          armorClass: data.armor_class || 10,
          initiative: data.initiative || 0,
          speed: data.speed || 30,
          proficiencyBonus: data.proficiency_bonus || 2,
          maxHp: data.max_hp || 10,
          currentHp: data.current_hp || 10,
          temporaryHp: data.temporary_hp || 0,
          
          // Массивы и объекты
          skills: typeof data.skills === 'string' 
            ? JSON.parse(data.skills) 
            : (data.skills || {}),
          attacks: typeof data.attacks === 'string' 
            ? JSON.parse(data.attacks) 
            : (data.attacks || []),
          spells: typeof data.spells === 'string' 
            ? JSON.parse(data.spells) 
            : (data.spells || []),
          equipment: typeof data.equipment === 'string' 
            ? JSON.parse(data.equipment) 
            : (data.equipment || []),
          abilities: typeof data.abilities === 'string' 
            ? JSON.parse(data.abilities) 
            : (data.abilities || []),
          
          // Описание
          traits: data.traits || '',
          ideals: data.ideals || '',
          bonds: data.bonds || '',
          flaws: data.flaws || '',
          appearance: data.appearance || '',
          backstory: data.backstory || '',
          alliesOrganizations: data.allies_organizations || '',
          treasures: data.treasures || '',
          features: data.features || ''
        });

        console.log('✓ Персонаж загружен:', data.name);
      } catch (error) {
        console.error('❌ Ошибка загрузки:', error);
        alert('Ошибка при загрузке персонажа: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  loadCharacterData();
}, []); // Пустой массив - только при первой загрузке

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
  const handleSave = async () => {
  const validation = validateCharacter(character);
  
  if (!validation.isValid) {
    setErrors(validation.errors);
    alert('Ошибки валидации:\n' + validation.errors.join('\n'));
    return;
  }

  setErrors([]);
  
  try {
    const endpoint = character.id 
      ? `/api/characters/${character.id}` 
      : '/api/characters';
    
    const method = character.id ? 'PUT' : 'POST';
    
    const response = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        // Основная информация
        name: character.name,
        class: character.class,
        race: character.race,
        level: character.level,
        background: character.background,
        alignment: character.alignment,
        
        // Характеристики
        strength: character.strength,
        dexterity: character.dexterity,
        constitution: character.constitution,
        intelligence: character.intelligence,
        wisdom: character.wisdom,
        charisma: character.charisma,
        
        // Боевые характеристики
        armor_class: character.armorClass,
        initiative: character.initiative,
        speed: character.speed,
        proficiency_bonus: character.proficiencyBonus,
        max_hp: character.maxHp,
        current_hp: character.currentHp,
        temporary_hp: character.temporaryHp,
        
        // Массивы и объекты
        skills: character.skills,
        attacks: character.attacks,
        spells: character.spells,
        equipment: character.equipment,
        abilities: character.abilities,
        
        // Описание
        traits: character.traits,
        ideals: character.ideals,
        bonds: character.bonds,
        flaws: character.flaws,
        appearance: character.appearance,
        backstory: character.backstory,
        allies_organizations: character.alliesOrganizations,
        treasures: character.treasures,
        features: character.features
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Ошибка: ${response.status}`);
    }

    const saved = await response.json();
    setCharacter(prev => ({ ...prev, id: saved.id }));
    setSavedMessage('✓ Персонаж сохранён на сайт!');
    logAction('Персонаж сохранен на сервер', { name: character.name, id: saved.id });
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

  if (loading) {
    return <div className="character-builder-page"><h2>Загрузка...</h2></div>;
  }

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