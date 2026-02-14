import React from 'react';
import { useCharacterCalculations } from '../hooks/useCharacterCalculations';
import styles from '../CharacterBuilder.module.css';

// Импорты данных
import races from '../../../data/5e-SRD-Races.json';
import classes from '../../../data/5e-SRD-Classes.json';
import backgrounds from '../../../data/5e-SRD-Backgrounds.json';
import alignments from '../../../data/5e-SRD-Alignments.json';

function Step1Basic({ 
  character, 
  updateField, 
  updateCharacter,
  validationErrors, 
  setValidationErrors,
  onNext, 
  onNavigate 
}) {
  const { selectedRace, selectedClass, getRaceSpeed } = useCharacterCalculations(character);

  // Обработчик выбора класса с шаблоном
  const handleClassChange = (classIndex) => {
    const cls = classes.find(c => c.index === classIndex);
    if (!cls) return;
    

    // HP по классам (базовые значения)
    const hpByClass = {
      'barbarian': 12,
      'fighter': 10,
      'wizard': 6,
      'rogue': 8,
      'cleric': 8,
      // Добавьте остальные классы
    };
    const hpValue = hpByClass[cls.index] || 10;

    updateCharacter({
      classIndex,
      hitPoints: hpValue,
      maxHp: hpValue,
      selectedSkills: [],
      selectedSpells: [],
      selectedCantrips: [],
      selectedEquipment: [],
      speed: getRaceSpeed(),
      abilityScores: {
        str: 10,
        dex: 10,
        con: 10,
        int: 10,
        wis: 10,
        cha: 10
      }
    });
  };

  // Валидация и переход дальше
  const handleNext = () => {
    const errors = [];
    
    if (!character.name?.trim()) {
      errors.push('Введите имя персонажа');
    }
    if (!character.race) {
      errors.push('Выберите расу');
    }
    if (!character.background) {
      errors.push('Выберите происхождение');
    }
    if (!character.classIndex) {
      errors.push('Выберите класс');
    }
    if (!character.alignment) {
      errors.push('Выберите мировоззрение');
    }
    
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    setValidationErrors([]);
    onNext();
  };

  // Получение описания расы
  const getRaceDescription = (raceName) => {
    const race = races.find(r => r.name === raceName);
    return race?.desc?.[0] || 'Описание отсутствует';
  };

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Шаг 1: Основная информация</h2>
      <p className={styles.stepDescription}>
        Заполните основную информацию о вашем персонаже
      </p>

      {/* Имя персонажа */}
      <div className={styles.formGroup}>
        <label className={styles.label}>Имя персонажа *</label>
        <input
          type="text"
          className={styles.input}
          value={character.name || ''}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder="Введите имя персонажа"
          maxLength={50}
        />
        <div className={styles.helperText}>
          Максимум 50 символов
        </div>
      </div>

      {/* Раса */}
      <div className={styles.formGroup}>
        <label className={styles.label}>Раса *</label>
        <select
          className={styles.select}
          value={character.race || ''}
          onChange={(e) => updateField('race', e.target.value)}
        >
          <option value="">Выберите расу</option>
          {races.map((race) => (
            <option key={race.index} value={race.name}>
              {race.name}
            </option>
          ))}
        </select>
        
        {character.race && (
          <div className={styles.infoCard}>
            <h4>Информация о расе: {character.race}</h4>
            <p><strong>Скорость:</strong> {getRaceSpeed()} фт/раунд</p>
            <p><strong>Описание:</strong> {getRaceDescription(character.race)}</p>
            {selectedRace?.ability_bonuses?.length > 0 && (
              <>
                <p><strong>Бонусы к характеристикам:</strong></p>
                <div className={styles.bonusGrid}>
                  {selectedRace.ability_bonuses.map((bonus, idx) => (
                    <div key={idx} className={styles.bonusItem}>
                      <span>{bonus.ability_score.name}</span>
                      <span className={styles.bonusValue}>+{bonus.bonus}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Происхождение */}
      <div className={styles.formGroup}>
        <label className={styles.label}>Происхождение *</label>
        <select
          className={styles.select}
          value={character.background || ''}
          onChange={(e) => updateField('background', e.target.value)}
        >
          <option value="">Выберите происхождение</option>
          {backgrounds.map((bg) => (
            <option key={bg.index} value={bg.index}>
              {bg.name}
            </option>
          ))}
        </select>
      </div>

      {/* Класс */}
      <div className={styles.formGroup}>
        <label className={styles.label}>Класс *</label>
        <select
          className={styles.select}
          value={character.classIndex || ''}
          onChange={(e) => handleClassChange(e.target.value)}
        >
          <option value="">Выберите класс</option>
          {classes.map((cls) => (
            <option key={cls.index} value={cls.index}>
              {cls.name}
            </option>
          ))}
        </select>
        
        {selectedClass && (
          <div className={styles.infoCard}>
            <h4>Информация о классе: {selectedClass.name}</h4>
            <p><strong>Кость здоровья:</strong> d{selectedClass.hit_die}</p>
            <p><strong>Спасброски:</strong> {
              selectedClass.saving_throws?.map(st => st.name).join(', ') || 'Нет данных'
            }</p>
            <p><strong>Описание:</strong> {selectedClass.desc?.[0] || 'Нет описания'}</p>
          </div>
        )}
      </div>

      {/* Мировоззрение */}
      <div className={styles.formGroup}>
        <label className={styles.label}>Мировоззрение *</label>
        <select
          className={styles.select}
          value={character.alignment || ''}
          onChange={(e) => updateField('alignment', e.target.value)}
        >
          <option value="">Выберите мировоззрение</option>
          {alignments.map((align) => (
            <option key={align.index} value={align.index}>
              {align.name}
            </option>
          ))}
        </select>
      </div>

      {/* Уровень */}
      <div className={styles.formGroup}>
        <label className={styles.label}>Уровень</label>
        <div className={styles.levelSelector}>
          <button 
            className={styles.levelBtn}
            onClick={() => updateField('level', Math.max(1, character.level - 1))}
            disabled={character.level <= 1}
          >
            -
          </button>
          <span className={styles.levelDisplay}>{character.level}</span>
          <button 
            className={styles.levelBtn}
            onClick={() => updateField('level', Math.min(20, character.level + 1))}
            disabled={character.level >= 20}
          >
            +
          </button>
        </div>
        <div className={styles.helperText}>
          Уровень 1-20. Опыт: {character.experience || 0}
        </div>
      </div>

      {/* Ошибки валидации */}
      {validationErrors.length > 0 && (
        <div className={styles.errorBox}>
          <h4>Исправьте следующие ошибки:</h4>
          {validationErrors.map((error, index) => (
            <p key={index} className={styles.errorText}>⚠️ {error}</p>
          ))}
        </div>
      )}

      {/* Навигация */}
      <div className={styles.navigation}>
        <button onClick={() => onNavigate('home')} className={styles.btnSecondary}>
                    ← К списку персонажей
        </button>
        
        <button 
          onClick={handleNext}
          className={styles.btnPrimary}
        >
          Далее: Характеристики →
        </button>
      </div>
    </div>
  );
}

export default Step1Basic;