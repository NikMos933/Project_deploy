import React, { useState } from 'react';
import './CharacterSheet.css';

function CharacterSheet() {
  const [character, setCharacter] = useState({
    // Базовая информация
    name: '',
    class: '',
    race: '',
    background: '',
    alignment: '',
    experiencePoints: 0,
    level: 1,
    playerName: '',

    // Характеристики
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,

    // Броня и защита
    armorClass: 10,
    initiative: 0,
    speed: 30,
    proficiencyBonus: 2,

    // Здоровье
    maxHp: 10,
    currentHp: 10,
    temporaryHp: 0,

    // Личность
    traits: '',
    ideals: '',
    bonds: '',
    flaws: '',

    // Внешность
    age: '',
    height: '',
    weight: '',
    eyes: '',
    skin: '',
    hair: '',

    // Описание
    appearance: '',
    backstory: '',
    alliesOrganizations: '',
    treasures: '',
    features: '',

    // НАВЫКИ (18 навыков D&D 5e)
    skills: {
      acrobatics: { proficient: false, value: 0 },
      animalHandling: { proficient: false, value: 0 },
      arcana: { proficient: false, value: 0 },
      athletics: { proficient: false, value: 0 },
      deception: { proficient: false, value: 0 },
      history: { proficient: false, value: 0 },
      insight: { proficient: false, value: 0 },
      intimidation: { proficient: false, value: 0 },
      investigation: { proficient: false, value: 0 },
      medicine: { proficient: false, value: 0 },
      nature: { proficient: false, value: 0 },
      perception: { proficient: false, value: 0 },
      performance: { proficient: false, value: 0 },
      persuasion: { proficient: false, value: 0 },
      religion: { proficient: false, value: 0 },
      sleightOfHand: { proficient: false, value: 0 },
      stealth: { proficient: false, value: 0 },
      survival: { proficient: false, value: 0 }
    },

    // ВЛАДЕНИЯ И ЯЗЫКИ
    proficiencies: '',
    languages: '',

    // АТАКИ И ЗАКЛИНАНИЯ
    attacks: [
      { name: '', bonus: '', damage: '', type: '' }
    ],

    // ЗАКЛИНАНИЯ
    spells: [
      { name: '', level: '', school: '' }
    ],

    // СНАРЯЖЕНИЕ И ИНВЕНТАРЬ
    equipment: [
      { name: '', quantity: '', weight: '' }
    ],

    // ВОЗМОЖНОСТИ И ЧЕРТЫ КЛАССА
    abilities: [
      { name: '', description: '' }
    ],

    // УСПЕХИ И ПРОВАЛЫ (спасброски против смерти)
    deathSaves: {
      successes: 0,
      failures: 0
    }
  });

  // Обработчик общих изменений
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCharacter(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Обработчик изменения умения
  const handleSkillChange = (skillKey, field, value) => {
    setCharacter(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        [skillKey]: {
          ...prev.skills[skillKey],
          [field]: field === 'proficient' ? !prev.skills[skillKey].proficient : value
        }
      }
    }));
  };

  // Обработчик атак
  const handleAttackChange = (index, field, value) => {
    const newAttacks = [...character.attacks];
    newAttacks[index][field] = value;
    setCharacter(prev => ({
      ...prev,
      attacks: newAttacks
    }));
  };

  const addAttack = () => {
    setCharacter(prev => ({
      ...prev,
      attacks: [...prev.attacks, { name: '', bonus: '', damage: '', type: '' }]
    }));
  };

  const removeAttack = (index) => {
    setCharacter(prev => ({
      ...prev,
      attacks: prev.attacks.filter((_, i) => i !== index)
    }));
  };

  // Обработчик заклинаний
  const handleSpellChange = (index, field, value) => {
    const newSpells = [...character.spells];
    newSpells[index][field] = value;
    setCharacter(prev => ({
      ...prev,
      spells: newSpells
    }));
  };

  const addSpell = () => {
    setCharacter(prev => ({
      ...prev,
      spells: [...prev.spells, { name: '', level: '', school: '' }]
    }));
  };

  const removeSpell = (index) => {
    setCharacter(prev => ({
      ...prev,
      spells: prev.spells.filter((_, i) => i !== index)
    }));
  };

  // Обработчик снаряжения
  const handleEquipmentChange = (index, field, value) => {
    const newEquipment = [...character.equipment];
    newEquipment[index][field] = value;
    setCharacter(prev => ({
      ...prev,
      equipment: newEquipment
    }));
  };

  const addEquipment = () => {
    setCharacter(prev => ({
      ...prev,
      equipment: [...prev.equipment, { name: '', quantity: '', weight: '' }]
    }));
  };

  const removeEquipment = (index) => {
    setCharacter(prev => ({
      ...prev,
      equipment: prev.equipment.filter((_, i) => i !== index)
    }));
  };

  // Обработчик способностей
  const handleAbilityChange = (index, field, value) => {
    const newAbilities = [...character.abilities];
    newAbilities[index][field] = value;
    setCharacter(prev => ({
      ...prev,
      abilities: newAbilities
    }));
  };

  const addAbility = () => {
    setCharacter(prev => ({
      ...prev,
      abilities: [...prev.abilities, { name: '', description: '' }]
    }));
  };

  const removeAbility = (index) => {
    setCharacter(prev => ({
      ...prev,
      abilities: prev.abilities.filter((_, i) => i !== index)
    }));
  };

  // Функция для расчёта модификатора
  const getModifier = (score) => {
    return Math.floor((parseInt(score) - 10) / 2);
  };

  // Сохранение
  const saveCharacter = () => {
    const json = JSON.stringify(character, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${character.name || 'character'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Загрузка
  const loadCharacter = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const loaded = JSON.parse(event.target.result);
          setCharacter(loaded);
          alert('Персонаж загружен!');
        } catch (error) {
          alert('Ошибка при загрузке файла');
        }
      };
      reader.readAsText(file);
    }
  };

  const skillsList = [
    { key: 'acrobatics', label: 'Акробатика', ability: 'dexterity' },
    { key: 'animalHandling', label: 'Дрессировка', ability: 'wisdom' },
    { key: 'arcana', label: 'Магия', ability: 'intelligence' },
    { key: 'athletics', label: 'Атлетика', ability: 'strength' },
    { key: 'deception', label: 'Обман', ability: 'charisma' },
    { key: 'history', label: 'История', ability: 'intelligence' },
    { key: 'insight', label: 'Проницательность', ability: 'wisdom' },
    { key: 'intimidation', label: 'Запугивание', ability: 'charisma' },
    { key: 'investigation', label: 'Расследование', ability: 'intelligence' },
    { key: 'medicine', label: 'Медицина', ability: 'wisdom' },
    { key: 'nature', label: 'Природа', ability: 'intelligence' },
    { key: 'perception', label: 'Внимание', ability: 'wisdom' },
    { key: 'performance', label: 'Исполнение', ability: 'charisma' },
    { key: 'persuasion', label: 'Убеждение', ability: 'charisma' },
    { key: 'religion', label: 'Религия', ability: 'intelligence' },
    { key: 'sleightOfHand', label: 'Ловкость рук', ability: 'dexterity' },
    { key: 'stealth', label: 'Скрытность', ability: 'dexterity' },
    { key: 'survival', label: 'Выживание', ability: 'wisdom' }
  ];

  return (
    <div className="character-sheet">
      {/* Кнопки управления */}
      <div className="sheet-controls">
        <button onClick={saveCharacter} className="btn-save">
          💾 Сохранить персонажа
        </button>
        <label className="btn-load">
          📂 Загрузить персонажа
          <input type="file" accept=".json" onChange={loadCharacter} style={{ display: 'none' }} />
        </label>
      </div>

      <div className="sheet-container">
        {/* ЗАГОЛОВОК */}
        <section className="section-header">
          <h1>D&D Лист персонажа 5е - Полная версия</h1>
        </section>

        {/* ОСНОВНАЯ ИНФОРМАЦИЯ */}
        <section className="basic-info">
          <h2>Основная информация</h2>
          <div className="info-row">
            <div className="info-field">
              <label>Имя персонажа</label>
              <input type="text" name="name" value={character.name} onChange={handleInputChange} />
            </div>
            <div className="info-field">
              <label>Класс и уровень</label>
              <input type="text" name="class" value={character.class} onChange={handleInputChange} />
            </div>
          </div>
          <div className="info-row">
            <div className="info-field">
              <label>Раса</label>
              <input type="text" name="race" value={character.race} onChange={handleInputChange} />
            </div>
            <div className="info-field">
              <label>Предыстория</label>
              <input type="text" name="background" value={character.background} onChange={handleInputChange} />
            </div>
          </div>
          <div className="info-row">
            <div className="info-field">
              <label>Мировоззрение</label>
              <input type="text" name="alignment" value={character.alignment} onChange={handleInputChange} />
            </div>
            <div className="info-field">
              <label>Имя игрока</label>
              <input type="text" name="playerName" value={character.playerName} onChange={handleInputChange} />
            </div>
          </div>
          <div className="info-row">
            <div className="info-field">
              <label>Опыт</label>
              <input type="number" name="experiencePoints" value={character.experiencePoints} onChange={handleInputChange} />
            </div>
          </div>
        </section>

        {/* ХАРАКТЕРИСТИКИ */}
        <section className="abilities">
          <h2>Основные характеристики</h2>
          <div className="abilities-grid">
            {[
              { key: 'strength', label: 'Сила' },
              { key: 'dexterity', label: 'Ловкость' },
              { key: 'constitution', label: 'Выносливость' },
              { key: 'intelligence', label: 'Интеллект' },
              { key: 'wisdom', label: 'Мудрость' },
              { key: 'charisma', label: 'Харизма' }
            ].map(ability => (
              <div key={ability.key} className="ability-box">
                <label>{ability.label}</label>
                <input
                  type="number"
                  name={ability.key}
                  value={character[ability.key]}
                  onChange={handleInputChange}
                  min="3"
                  max="20"
                />
                <div className="modifier">
                  {getModifier(character[ability.key]) >= 0 ? '+' : ''}
                  {getModifier(character[ability.key])}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* БОЕВЫЕ ХАРАКТЕРИСТИКИ */}
        <section className="combat-stats">
          <h2>Боевые характеристики</h2>
          <div className="combat-row">
            <div className="combat-field">
              <label>Класс Брони (КБ)</label>
              <input type="number" name="armorClass" value={character.armorClass} onChange={handleInputChange} />
            </div>
            <div className="combat-field">
              <label>Инициатива</label>
              <input type="number" name="initiative" value={character.initiative} onChange={handleInputChange} />
            </div>
            <div className="combat-field">
              <label>Скорость</label>
              <input type="number" name="speed" value={character.speed} onChange={handleInputChange} />
            </div>
            <div className="combat-field">
              <label>Бонус умения</label>
              <input type="number" name="proficiencyBonus" value={character.proficiencyBonus} onChange={handleInputChange} />
            </div>
          </div>

          {/* ЗДОРОВЬЕ */}
          <div className="health-section">
            <div className="health-field">
              <label>Максимум ПЗ</label>
              <input type="number" name="maxHp" value={character.maxHp} onChange={handleInputChange} />
            </div>
            <div className="health-field">
              <label>Текущее ПЗ</label>
              <input type="number" name="currentHp" value={character.currentHp} onChange={handleInputChange} />
            </div>
            <div className="health-field">
              <label>Временное ПЗ</label>
              <input type="number" name="temporaryHp" value={character.temporaryHp} onChange={handleInputChange} />
            </div>
          </div>
        </section>

        {/* НАВЫКИ */}
        <section className="skills-section">
          <h2>Навыки</h2>
          <div className="skills-grid">
            {skillsList.map(skill => (
              <div key={skill.key} className="skill-item">
                <input
                  type="checkbox"
                  checked={character.skills[skill.key].proficient}
                  onChange={() => handleSkillChange(skill.key, 'proficient', null)}
                  className="skill-checkbox"
                />
                <label>{skill.label}</label>
                <input
                  type="number"
                  value={character.skills[skill.key].value}
                  onChange={(e) => handleSkillChange(skill.key, 'value', e.target.value)}
                  className="skill-value"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </section>

        {/* ВЛАДЕНИЯ И ЯЗЫКИ */}
        <section className="proficiencies-section">
          <h2>Владения и языки</h2>
          <div className="proficiencies-field">
            <label>Владения оружием и броней</label>
            <textarea
              name="proficiencies"
              value={character.proficiencies}
              onChange={handleInputChange}
              placeholder="Перечислите все владения..."
            />
          </div>
          <div className="proficiencies-field">
            <label>Языки</label>
            <textarea
              name="languages"
              value={character.languages}
              onChange={handleInputChange}
              placeholder="Перечислите языки..."
            />
          </div>
        </section>

        {/* АТАКИ И ЗАКЛИНАНИЯ */}
        <section className="attacks-section">
          <h2>Атаки и боевые возможности</h2>
          {character.attacks.map((attack, index) => (
            <div key={index} className="attack-item">
              <input
                type="text"
                placeholder="Название атаки"
                value={attack.name}
                onChange={(e) => handleAttackChange(index, 'name', e.target.value)}
              />
              <input
                type="text"
                placeholder="Бонус (например, +5)"
                value={attack.bonus}
                onChange={(e) => handleAttackChange(index, 'bonus', e.target.value)}
              />
              <input
                type="text"
                placeholder="Урон (например, 1d8+3)"
                value={attack.damage}
                onChange={(e) => handleAttackChange(index, 'damage', e.target.value)}
              />
              <input
                type="text"
                placeholder="Тип (рубящий, колющий и т.д.)"
                value={attack.type}
                onChange={(e) => handleAttackChange(index, 'type', e.target.value)}
              />
              <button onClick={() => removeAttack(index)} className="btn-remove">✕</button>
            </div>
          ))}
          <button onClick={addAttack} className="btn-add">+ Добавить атаку</button>
        </section>

        {/* ЗАКЛИНАНИЯ */}
        <section className="spells-section">
          <h2>Заклинания</h2>
          {character.spells.map((spell, index) => (
            <div key={index} className="spell-item">
              <input
                type="text"
                placeholder="Название заклинания"
                value={spell.name}
                onChange={(e) => handleSpellChange(index, 'name', e.target.value)}
              />
              <input
                type="text"
                placeholder="Уровень (0-9)"
                value={spell.level}
                onChange={(e) => handleSpellChange(index, 'level', e.target.value)}
              />
              <input
                type="text"
                placeholder="Школа магии"
                value={spell.school}
                onChange={(e) => handleSpellChange(index, 'school', e.target.value)}
              />
              <button onClick={() => removeSpell(index)} className="btn-remove">✕</button>
            </div>
          ))}
          <button onClick={addSpell} className="btn-add">+ Добавить заклинание</button>
        </section>

        {/* СНАРЯЖЕНИЕ */}
        <section className="equipment-section">
          <h2>Снаряжение и инвентарь</h2>
          {character.equipment.map((item, index) => (
            <div key={index} className="equipment-item">
              <input
                type="text"
                placeholder="Название предмета"
                value={item.name}
                onChange={(e) => handleEquipmentChange(index, 'name', e.target.value)}
              />
              <input
                type="number"
                placeholder="Количество"
                value={item.quantity}
                onChange={(e) => handleEquipmentChange(index, 'quantity', e.target.value)}
              />
              <input
                type="text"
                placeholder="Вес"
                value={item.weight}
                onChange={(e) => handleEquipmentChange(index, 'weight', e.target.value)}
              />
              <button onClick={() => removeEquipment(index)} className="btn-remove">✕</button>
            </div>
          ))}
          <button onClick={addEquipment} className="btn-add">+ Добавить предмет</button>
        </section>

        {/* СПОСОБНОСТИ И ЧЕРТЫ КЛАССА */}
        <section className="abilities-traits-section">
          <h2>Способности и черты класса</h2>
          {character.abilities.map((ability, index) => (
            <div key={index} className="ability-trait-item">
              <input
                type="text"
                placeholder="Название способности"
                value={ability.name}
                onChange={(e) => handleAbilityChange(index, 'name', e.target.value)}
              />
              <textarea
                placeholder="Описание..."
                value={ability.description}
                onChange={(e) => handleAbilityChange(index, 'description', e.target.value)}
              />
              <button onClick={() => removeAbility(index)} className="btn-remove">✕</button>
            </div>
          ))}
          <button onClick={addAbility} className="btn-add">+ Добавить способность</button>
        </section>

        {/* ЛИЧНОСТЬ */}
        <section className="personality">
          <h2>Характер и личность</h2>
          <div className="personality-field">
            <label>Особенности личности</label>
            <textarea
              name="traits"
              value={character.traits}
              onChange={handleInputChange}
              placeholder="Опишите черты характера"
            />
          </div>
          <div className="personality-field">
            <label>Идеалы</label>
            <textarea
              name="ideals"
              value={character.ideals}
              onChange={handleInputChange}
              placeholder="Во что верит ваш персонаж"
            />
          </div>
          <div className="personality-field">
            <label>Узы</label>
            <textarea
              name="bonds"
              value={character.bonds}
              onChange={handleInputChange}
              placeholder="Люди, места, события..."
            />
          </div>
          <div className="personality-field">
            <label>Изъяны</label>
            <textarea
              name="flaws"
              value={character.flaws}
              onChange={handleInputChange}
              placeholder="Слабости и недостатки"
            />
          </div>
        </section>

        {/* ВНЕШНОСТЬ */}
        <section className="appearance">
          <h2>Внешность</h2>
          <div className="appearance-row">
            <div className="appearance-field">
              <label>Возраст</label>
              <input type="text" name="age" value={character.age} onChange={handleInputChange} />
            </div>
            <div className="appearance-field">
              <label>Рост</label>
              <input type="text" name="height" value={character.height} onChange={handleInputChange} />
            </div>
            <div className="appearance-field">
              <label>Вес</label>
              <input type="text" name="weight" value={character.weight} onChange={handleInputChange} />
            </div>
          </div>
          <div className="appearance-row">
            <div className="appearance-field">
              <label>Глаза</label>
              <input type="text" name="eyes" value={character.eyes} onChange={handleInputChange} />
            </div>
            <div className="appearance-field">
              <label>Кожа</label>
              <input type="text" name="skin" value={character.skin} onChange={handleInputChange} />
            </div>
            <div className="appearance-field">
              <label>Волосы</label>
              <input type="text" name="hair" value={character.hair} onChange={handleInputChange} />
            </div>
          </div>
        </section>

        {/* ОПИСАНИЕ И ФОНОВАЯ ИНФОРМАЦИЯ */}
        <section className="description">
          <h2>Описание персонажа</h2>
          <div className="description-field">
            <label>Общая внешность</label>
            <textarea
              name="appearance"
              value={character.appearance}
              onChange={handleInputChange}
              placeholder="Подробное описание внешности"
            />
          </div>
          <div className="description-field">
            <label>Предыстория</label>
            <textarea
              name="backstory"
              value={character.backstory}
              onChange={handleInputChange}
              placeholder="История вашего персонажа"
            />
          </div>
          <div className="description-field">
            <label>Союзники и организации</label>
            <textarea
              name="alliesOrganizations"
              value={character.alliesOrganizations}
              onChange={handleInputChange}
            />
          </div>
          <div className="description-field">
            <label>Сокровища</label>
            <textarea
              name="treasures"
              value={character.treasures}
              onChange={handleInputChange}
            />
          </div>
          <div className="description-field">
            <label>Прочие свойства и особенности</label>
            <textarea
              name="features"
              value={character.features}
              onChange={handleInputChange}
            />
          </div>
        </section>

        {/* УСПЕХИ И ПРОВАЛЫ */}
        <section className="death-saves">
          <h2>Спасброски против смерти</h2>
          <div className="death-saves-row">
            <div className="death-save-field">
              <label>Успехи</label>
              <div className="death-save-boxes">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className={`death-save-box ${i < character.deathSaves.successes ? 'checked' : ''}`}
                    onClick={() => {
                      if (i < character.deathSaves.successes) {
                        setCharacter(prev => ({
                          ...prev,
                          deathSaves: { ...prev.deathSaves, successes: character.deathSaves.successes - 1 }
                        }));
                      } else if (i === character.deathSaves.successes) {
                        setCharacter(prev => ({
                          ...prev,
                          deathSaves: { ...prev.deathSaves, successes: character.deathSaves.successes + 1 }
                        }));
                      }
                    }}
                  >
                    ✓
                  </div>
                ))}
              </div>
            </div>
            <div className="death-save-field">
              <label>Провалы</label>
              <div className="death-save-boxes">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className={`death-save-box failure ${i < character.deathSaves.failures ? 'checked' : ''}`}
                    onClick={() => {
                      if (i < character.deathSaves.failures) {
                        setCharacter(prev => ({
                          ...prev,
                          deathSaves: { ...prev.deathSaves, failures: character.deathSaves.failures - 1 }
                        }));
                      } else if (i === character.deathSaves.failures) {
                        setCharacter(prev => ({
                          ...prev,
                          deathSaves: { ...prev.deathSaves, failures: character.deathSaves.failures + 1 }
                        }));
                      }
                    }}
                  >
                    ✗
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Кнопки внизу */}
      <div className="sheet-controls">
        <button onClick={saveCharacter} className="btn-save">
          💾 Сохранить персонажа
        </button>
        <label className="btn-load">
          📂 Загрузить персонажа
          <input type="file" accept=".json" onChange={loadCharacter} style={{ display: 'none' }} />
        </label>
      </div>
    </div>
  );
}

export default CharacterSheet;