import React, { useState, useEffect } from 'react';
import './CharacterBuilder.css';

// Импортируем переведённые данные
import abilityScores from '../../data/5e-SRD-Ability-Scores.json';
import classes from '../../data/5e-SRD-Classes.json';
import alignments from '../../data/5e-SRD-Alignments.json';
import spells from '../../data/5e-SRD-Spells.json';
import levels from '../../data/5e-SRD-Levels.json';

// Стандартное значение персонажа
const defaultCharacter = {
  name: '',
  classIndex: '',
  abilityScores: {
    str: 10,
    dex: 10,
    con: 10,
    int: 10,
    wis: 10,
    cha: 10
  },
  alignment: '',
  level: 1,
  experience: 0,
  hitPoints: 0,
  armorClass: 10,
  selectedSkills: [],
  
  // Заклинания
  spells: [],
  cantrips: [],
  spellSlots: {
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0,
    level5: 0,
    level6: 0,
    level7: 0,
    level8: 0,
    level9: 0
  },
  
  equipment: [],
  background: '',
  personality: {
    traits: '',
    ideals: '',
    bonds: '',
    flaws: '',
    appearance: '',
    backstory: ''
  }
};

function CharacterBuilder({ onNavigate, initialCharacter }) {
  const [character, setCharacter] = useState(initialCharacter || defaultCharacter);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Получаем выбранный класс и мировоззрение
  const selectedClass = classes.find(c => c.index === character.classIndex);
  const selectedAlignment = alignments.find(a => a.index === character.alignment);

  // Получаем данные уровня из levels.json
  const characterLevelData = levels.find(
    l => l.class.index === selectedClass?.index && l.level === character.level
  );

  const profBonus = characterLevelData?.prof_bonus || 2;
  const features = characterLevelData?.features || [];
  const spellcasting = characterLevelData?.spellcasting;
  const classSpecific = characterLevelData?.class_specific;

  // Определяем, магический ли класс
  const magicClasses = ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'warlock', 'paladin', 'ranger'];
  const isMagicClass = selectedClass && magicClasses.includes(selectedClass.index);

  // Фильтруем заклинания по классу И по уровню персонажа
  const classSpells = spells.filter(spell => 
    spell.classes && 
    spell.classes.some(c => c.index === selectedClass?.index) &&
    spell.level <= character.level
  );

  const cantrips = classSpells.filter(s => s.level === 0);
  const leveledSpells = classSpells.filter(s => s.level > 0);

  // ===== ОБРАБОТЧИКИ =====

  const handleChange = (field, value) => {
    setCharacter({ ...character, [field]: value });
  };

  const handleAbilityChange = (ability, value) => {
    const numValue = parseInt(value) || 10;
    setCharacter({
      ...character,
      abilityScores: {
        ...character.abilityScores,
        [ability]: numValue
      }
    });
  };

  const getModifier = (score) => Math.floor((score - 10) / 2);

  const handleSkillToggle = (skillIndex) => {
    const maxChoices = selectedClass?.proficiency_choices?.[0]?.choose || 0;
    if (character.selectedSkills.includes(skillIndex)) {
      setCharacter({
        ...character,
        selectedSkills: character.selectedSkills.filter(s => s !== skillIndex)
      });
    } else if (character.selectedSkills.length < maxChoices) {
      setCharacter({
        ...character,
        selectedSkills: [...character.selectedSkills, skillIndex]
      });
    }
  };

  const handleSpellToggle = (spellIndex, isCantrip) => {
    if (isCantrip) {
      if (character.cantrips.includes(spellIndex)) {
        setCharacter({
          ...character,
          cantrips: character.cantrips.filter(s => s !== spellIndex)
        });
      } else {
        setCharacter({
          ...character,
          cantrips: [...character.cantrips, spellIndex]
        });
      }
    } else {
      if (character.spells.includes(spellIndex)) {
        setCharacter({
          ...character,
          spells: character.spells.filter(s => s !== spellIndex)
        });
      } else {
        setCharacter({
          ...character,
          spells: [...character.spells, spellIndex]
        });
      }
    }
  };

  const handlePersonalityChange = (field, value) => {
    setCharacter({
      ...character,
      personality: {
        ...character.personality,
        [field]: value
      }
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      if (!character.name) {
        alert('Введите имя персонажа');
        return;
      }
      if (!character.classIndex) {
        alert('Выберите класс');
        return;
      }

      if (initialCharacter?.id) {
        await fetch(`/api/characters/${initialCharacter.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(character)
        });
      } else {
        await fetch('/api/characters', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(character)
        });
      }
      alert('Персонаж сохранён');
      onNavigate('characters');
    } catch (error) {
      alert('Ошибка при сохранении: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadJSON = () => {
    const dataStr = JSON.stringify(character, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${character.name || 'character'}.json`;
    link.click();
  };

  // ===== РЕНДЕР =====

  return (
    <div className="character-builder">
      <h1>Создание персонажа</h1>

      {/* Прогресс-бар */}
      <div className="progress-bar">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>1. Класс</div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>2. Характеристики</div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>3. Навыки</div>
        {isMagicClass && <div className={`step ${step >= 4 ? 'active' : ''}`}>4. Заклинания</div>}
        <div className={`step ${step >= (isMagicClass ? 5 : 4) ? 'active' : ''}`}>{isMagicClass ? '5' : '4'}. Описание</div>
      </div>

      {/* ШАГ 1: КЛАСС */}
      {step === 1 && (
        <div className="step-content">
          <h2>Шаг 1: Выберите класс</h2>
          
          <div className="form-group">
            <label>Имя персонажа:</label>
            <input
              type="text"
              placeholder="Введите имя"
              value={character.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Класс:</label>
            <select
              value={character.classIndex}
              onChange={(e) => handleChange('classIndex', e.target.value)}
            >
              <option value="">Выберите класс</option>
              {classes.map((cls) => (
                <option key={cls.index} value={cls.index}>{cls.name}</option>
              ))}
            </select>
          </div>

          {selectedClass && (
            <div className="class-info">
              <h3>{selectedClass.name}</h3>
              <p><strong>Кость здоровья:</strong> d{selectedClass.hit_die}</p>
              <p><strong>Спасброски:</strong> {selectedClass.saving_throws?.map(s => s.name).join(', ') || 'Нет данных'}</p>
              {selectedClass.proficiencies && selectedClass.proficiencies.length > 0 && (
                <p><strong>Владения:</strong> {selectedClass.proficiencies.map(p => p.name).join(', ')}</p>
              )}
            </div>
          )}

          <div className="form-group">
            <label>Мировоззрение:</label>
            <select
              value={character.alignment}
              onChange={(e) => handleChange('alignment', e.target.value)}
            >
              <option value="">Выберите мировоззрение</option>
              {alignments.map((align) => (
                <option key={align.index} value={align.index}>
                  {align.name} ({align.abbreviation})
                </option>
              ))}
            </select>
          </div>

          {selectedAlignment && (
            <div className="alignment-info">
              <p>{selectedAlignment.desc}</p>
            </div>
          )}

          {/* Выбор уровня */}
          <div className="form-group">
            <label>Уровень персонажа:</label>
            <select
              value={character.level}
              onChange={(e) => handleChange('level', parseInt(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* ШАГ 2: ХАРАКТЕРИСТИКИ */}
      {step === 2 && (
        <div className="step-content">
          <h2>Шаг 2: Распределите характеристики</h2>
          <p className="hint">Вводите значения от 8 до 20. Модификатор рассчитывается автоматически.</p>
          
          <div className="ability-scores-grid">
            {abilityScores.map((ability) => (
              <div key={ability.index} className="ability-card">
                <h3>{ability.full_name}</h3>
                <p className="ability-abbr">{ability.name}</p>
                <div className="ability-input">
                  <input
                    type="number"
                    min="8"
                    max="20"
                    value={character.abilityScores[ability.index] || 10}
                    onChange={(e) => handleAbilityChange(ability.index, e.target.value)}
                  />
                </div>
                <div className="modifier-box">
                  <span className="modifier-label">Модификатор</span>
                  <span className="modifier-value">{getModifier(character.abilityScores[ability.index] || 10) >= 0 ? '+' : ''}{getModifier(character.abilityScores[ability.index] || 10)}</span>
                </div>
                <p className="ability-desc">{ability.desc[0]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ШАГ 3: НАВЫКИ */}
      {step === 3 && selectedClass && selectedClass.proficiency_choices && (
        <div className="step-content">
          <h2>Шаг 3: Выберите навыки</h2>
          
          {selectedClass.proficiency_choices.map((choice, idx) => (
            <div key={idx} className="skill-choice">
              <h3>{choice.desc}</h3>
              <div className="skills-grid">
                {choice.from.options.map((option) => (
                  <label key={option.item.index} className="skill-item">
                    <input
                      type="checkbox"
                      checked={character.selectedSkills.includes(option.item.index)}
                      onChange={() => handleSkillToggle(option.item.index)}
                      disabled={
                        !character.selectedSkills.includes(option.item.index) &&
                        character.selectedSkills.length >= choice.choose
                      }
                    />
                    <span>{option.item.name}</span>
                  </label>
                ))}
              </div>
              <p className="skill-counter">Выбрано: {character.selectedSkills.length} из {choice.choose}</p>
            </div>
          ))}
        </div>
      )}

      {/* ШАГ 4: ЗАКЛИНАНИЯ (только для магических классов) */}
      {step === 4 && isMagicClass && (
        <div className="step-content">
          <h2>Шаг 4: Выберите заклинания</h2>

          {cantrips.length > 0 && (
            <div className="spell-section">
              <h3>Заговоры</h3>
              <div className="spells-grid">
                {cantrips.map((spell) => (
                  <label key={spell.index} className="spell-item">
                    <input
                      type="checkbox"
                      checked={character.cantrips.includes(spell.index)}
                      onChange={() => handleSpellToggle(spell.index, true)}
                    />
                    <div className="spell-info">
                      <strong>{spell.name}</strong>
                      <p className="spell-desc">{spell.desc?.[0] || 'Нет описания'}</p>
                    </div>
                  </label>
                ))}
              </div>
              <p className="spell-counter">Выбрано заговоров: {character.cantrips.length}</p>
            </div>
          )}

          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((level) => {
            const spellsOfLevel = leveledSpells.filter(s => s.level === level);
            if (spellsOfLevel.length === 0) return null;

            return (
              <div key={`level-${level}`} className="spell-section">
                <h3>Заклинания {level} уровня</h3>
                <div className="spells-grid">
                  {spellsOfLevel.map((spell) => (
                    <label key={spell.index} className="spell-item">
                      <input
                        type="checkbox"
                        checked={character.spells.includes(spell.index)}
                        onChange={() => handleSpellToggle(spell.index, false)}
                      />
                      <div className="spell-info">
                        <strong>{spell.name}</strong>
                        <p className="spell-level">Уровень: {spell.level}</p>
                        <p className="spell-desc">{spell.desc?.[0]?.substring(0, 80) || 'Нет описания'}...</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ШАГ 5 (или 4): ОПИСАНИЕ */}
      {step === (isMagicClass ? 5 : 4) && (
        <div className="step-content">
          <h2>Шаг {isMagicClass ? 5 : 4}: Описание персонажа</h2>

          {/* Резюме */}
          <div className="summary">
            <div className="summary-item"><strong>Имя:</strong> {character.name}</div>
            <div className="summary-item"><strong>Класс:</strong> {selectedClass?.name || 'Не выбран'}</div>
            <div className="summary-item"><strong>Уровень:</strong> {character.level}</div>
            <div className="summary-item"><strong>Мировоззрение:</strong> {selectedAlignment?.name || 'Не выбрано'}</div>
            <div className="summary-item"><strong>Бонус владения:</strong> +{profBonus}</div>
            <div className="summary-item"><strong>Выбрано навыков:</strong> {character.selectedSkills.length}</div>
            
            {isMagicClass && (
              <>
                <div className="summary-item"><strong>Заговоры:</strong> {character.cantrips.length}</div>
                <div className="summary-item"><strong>Заклинания:</strong> {character.spells.length}</div>
                {spellcasting && (
                  <>
                    <div className="summary-item"><strong>Известные заклинания:</strong> {spellcasting.spells_known || 0}</div>
                    <div className="summary-item"><strong>Слоты 1 уровня:</strong> {spellcasting.spell_slots_level_1 || 0}</div>
                  </>
                )}
              </>
            )}

            {/* Показываем особенности уровня */}
            {features.length > 0 && (
              <div className="summary-item">
                <strong>Особенности:</strong>
                <ul>
                  {features.map((f) => (
                    <li key={f.index}>{f.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Поля описания */}
          <div className="personality-section">
            <h3>Личность и описание</h3>

            <div className="form-group">
              <label>Черты характера:</label>
              <textarea
                placeholder="Какие черты характера у вашего персонажа?"
                value={character.personality.traits}
                onChange={(e) => handlePersonalityChange('traits', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Идеалы:</label>
              <textarea
                placeholder="Во что верит ваш персонаж?"
                value={character.personality.ideals}
                onChange={(e) => handlePersonalityChange('ideals', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Связи:</label>
              <textarea
                placeholder="Что или кто важен для вашего персонажа?"
                value={character.personality.bonds}
                onChange={(e) => handlePersonalityChange('bonds', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Изъяны:</label>
              <textarea
                placeholder="Какие слабости или уязвимости у персонажа?"
                value={character.personality.flaws}
                onChange={(e) => handlePersonalityChange('flaws', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Внешность:</label>
              <textarea
                placeholder="Опишите внешний вид персонажа"
                value={character.personality.appearance}
                onChange={(e) => handlePersonalityChange('appearance', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Предыстория:</label>
              <textarea
                placeholder="История вашего персонажа"
                value={character.personality.backstory}
                onChange={(e) => handlePersonalityChange('backstory', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {/* ===== НАВИГАЦИОННЫЕ КНОПКИ ===== */}
      <div className="navigation-buttons">
        
        {/* КНОПКА "Назад" (показываем, если не на первом шаге) */}
        {step > 1 && (step !== 3 && step !== 4) && (
          <button 
            onClick={() => setStep(step - 1)} 
            className="btn btn-secondary" 
            disabled={loading}
          >
            ← Назад
          </button>
        )}
        {step === 3 && (
          <button 
            onClick={() => {
              setCharacter({...character,selectedSkills: []});
              setStep(step - 1);
            }}
            className="btn btn-warning"
          >
            ← Назад
          </button>
        )}


        {step === 4 && (
          <button 
            onClick={() => {
              setCharacter({...character,cantrips: [],spells: []});
              setStep(step - 1);
            }}
            className="btn btn-warning"
          >
            ← Назад
          </button>
        )}


        {/* КНОПКА "Далее" (показываем, если не на последнем шаге) */}
        {step < (isMagicClass ? 5 : 4) && (
          <button
            onClick={() => {
              // Проверяем, выбран ли класс на первом шаге
              if (step === 1 && !character.name) {
                alert('Впишите имя персонажа');
                return;
              }
              if (step === 1 && !character.classIndex) {
                alert('Выберите класс');
                return;
              }
              if (step === 1 && !character.alignment) {
                alert('Выберите мировозрение');
                return;
              }
              // Переходим на следующий шаг
              setStep(step + 1);
            }}
            className="btn btn-primary"
            disabled={loading}
          >
            Далее →
          </button>
        )}


        {/* КНОПКИ "Сохранить" И "Скачать JSON" (показываем на последнем шаге) */}
        {step === (isMagicClass ? 5 : 4) && (
          <>
            {/* Сохранить в базу данных */}
            <button 
              onClick={handleSave} 
              className="btn btn-success" 
              disabled={loading}
            >
              {loading ? 'Сохранение...' : 'Сохранить персонажа'}
            </button>
            
            {/* Скачать как JSON файл */}
            <button 
              onClick={handleDownloadJSON} 
              className="btn btn-info" 
              disabled={loading}
            >
              Скачать JSON
            </button>
          </>
        )}


        {/* КНОПКА "Отмена" (всегда видна) */}
        <button 
          onClick={() => onNavigate('characters')} 
          className="btn btn-secondary" 
          disabled={loading}
        >
          Отмена
        </button>
      </div>
    </div>
  );
}

export default CharacterBuilder;

