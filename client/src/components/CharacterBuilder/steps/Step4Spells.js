import React from 'react';
import { useCharacterCalculations } from '../hooks/useCharacterCalculations';
// ИМПОРТИРУЕМ УТИЛИТЫ ДЛЯ ЗАКЛИНАНИЙ
import {
  isMagicClass,
  getSpellsForClass,
  filterSpellsByLevel,
  getShortSpellDescription,
  getSpellSchool,
  calculateSpellSlots
} from '../utils/spellCalculations';
import styles from '../CharacterBuilder.module.css';

function Step4Spells({ 
  character, 
  updateCharacter, 
  validationErrors, 
  setValidationErrors,
  onNext, 
  onBack 
}) {
  const { selectedClass } = useCharacterCalculations(character);

  // Используем утилиту для проверки магического класса
  const classIsMagic = isMagicClass(character.classIndex);

  // Если класс не магический
  if (!classIsMagic) {
    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Шаг 4: Заклинания</h2>
        <div className={styles.noMagicBox}>
          <h3>Ваш класс не использует заклинания</h3>
          <p>
            Класс <strong>{selectedClass?.name}</strong> не является заклинателем.
            Вы можете пропустить этот шаг.
          </p>
          <div className={styles.navigation}>
            <button onClick={onBack} className={styles.btnSecondary}>
              ← Назад: Навыки
            </button>
            <button onClick={onNext} className={styles.btnPrimary}>
              Далее: Снаряжение →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Используем утилиты для работы с заклинаниями
  const allClassSpells = getSpellsForClass(character.classIndex);
  const cantrips = filterSpellsByLevel(allClassSpells, 0);
  const level1Spells = filterSpellsByLevel(allClassSpells, 1);
  
  // Используем утилиту для расчета слотов
  const spellSlots = calculateSpellSlots(character.level, character.classIndex)[0]; // Слоты 1 уровня
  
  const selectedCantrips = character.selectedCantrips || [];
  const selectedSpells = character.selectedSpells || [];

  // Обработчики выбора
  const handleCantripToggle = (spellIndex) => {
    const current = [...selectedCantrips];
    
    if (current.includes(spellIndex)) {
      updateCharacter({
        selectedCantrips: current.filter(id => id !== spellIndex)
      });
    } else {
      updateCharacter({
        selectedCantrips: [...current, spellIndex]
      });
    }
  };

  const handleSpellToggle = (spellIndex) => {
    const current = [...selectedSpells];
    
    if (current.includes(spellIndex)) {
      updateCharacter({
        selectedSpells: current.filter(id => id !== spellIndex)
      });
    } else if (current.length < spellSlots) {
      updateCharacter({
        selectedSpells: [...current, spellIndex]
      });
    }
  };

  // Валидация
  const handleNext = () => {
    const errors = [];
    
    // Проверка заговоров (обычно 2-3 на 1 уровне)
    if (selectedCantrips.length < 2) {
      errors.push(`Рекомендуется выбрать минимум 2 заговора`);
    }
    
    // Проверка заклинаний
    if (spellSlots > 0 && selectedSpells.length < Math.floor(spellSlots / 2)) {
      errors.push(`Рекомендуется выбрать больше заклинаний для эффективности`);
    }
    
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    setValidationErrors([]);
    onNext();
  };

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Шаг 4: Заклинания</h2>
      
      {/* Информация о заклинаниях */}
      <div className={styles.spellInfoBox}>
        <h3>Информация о заклинаниях</h3>
        <div className={styles.spellStats}>
          <div className={styles.spellStat}>
            <span className={styles.statLabel}>Слотов заклинаний 1 уровня:</span>
            <span className={styles.statValue}>{spellSlots}</span>
          </div>
          <div className={styles.spellStat}>
            <span className={styles.statLabel}>Доступно заговоров:</span>
            <span className={styles.statValue}>{cantrips.length}</span>
          </div>
          <div className={styles.spellStat}>
            <span className={styles.statLabel}>Доступно заклинаний 1 уровня:</span>
            <span className={styles.statValue}>{level1Spells.length}</span>
          </div>
        </div>
      </div>

      {/* Заговоры */}
      <div className={styles.spellSection}>
        <div className={styles.spellSectionHeader}>
          <h3>Заговоры (Cantrips)</h3>
          <div className={styles.spellCounter}>
            Выбрано: {selectedCantrips.length} (рекомендуется 2-4)
          </div>
        </div>
        
        <div className={styles.spellsGrid}>
          {cantrips.map(spell => {
            const isSelected = selectedCantrips.includes(spell.index);
            
            return (
              <div
                key={spell.index}
                className={`${styles.spellCard} ${isSelected ? styles.spellSelected : ''}`}
                onClick={() => handleCantripToggle(spell.index)}
              >
                <div className={styles.spellCardHeader}>
                  <div className={styles.spellName}>{spell.name}</div>
                  <div className={styles.spellLevel}>Заговор</div>
                </div>
                
                {/* Используем утилиты для информации о заклинании */}
                <div className={styles.spellDetails}>
                  <div className={styles.spellDetail}>
                    <span className={styles.detailLabel}>Школа:</span>
                    <span className={styles.detailValue}>{getSpellSchool(spell)}</span>
                  </div>
                  {spell.casting_time && (
                    <div className={styles.spellDetail}>
                      <span className={styles.detailLabel}>Время:</span>
                      <span className={styles.detailValue}>{spell.casting_time}</span>
                    </div>
                  )}
                </div>
                
                {/* Используем утилиту для описания */}
                <div className={styles.spellDescription}>
                  {getShortSpellDescription(spell)}
                </div>
                
                {isSelected && (
                  <div className={styles.spellSelectedIndicator}>
                    ✓ Выбрано
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Заклинания 1 уровня */}
      <div className={styles.spellSection}>
        <div className={styles.spellSectionHeader}>
          <h3>Заклинания 1 уровня</h3>
          <div className={styles.spellCounter}>
            Выбрано: {selectedSpells.length} / {spellSlots}
          </div>
        </div>
        
        <div className={styles.spellsGrid}>
          {level1Spells.map(spell => {
            const isSelected = selectedSpells.includes(spell.index);
            const canSelect = selectedSpells.length < spellSlots;
            
            return (
              <div
                key={spell.index}
                className={`${styles.spellCard} 
                  ${isSelected ? styles.spellSelected : ''} 
                  ${!canSelect && !isSelected ? styles.spellDisabled : ''}`}
                onClick={() => {
                  if (isSelected || canSelect) {
                    handleSpellToggle(spell.index);
                  }
                }}
              >
                <div className={styles.spellCardHeader}>
                  <div className={styles.spellName}>{spell.name}</div>
                  <div className={styles.spellLevel}>Уровень {spell.level}</div>
                </div>
                
                <div className={styles.spellDetails}>
                  <div className={styles.spellDetail}>
                    <span className={styles.detailLabel}>Школа:</span>
                    <span className={styles.detailValue}>{getSpellSchool(spell)}</span>
                  </div>
                  {spell.casting_time && (
                    <div className={styles.spellDetail}>
                      <span className={styles.detailLabel}>Время:</span>
                      <span className={styles.detailValue}>{spell.casting_time}</span>
                    </div>
                  )}
                </div>
                
                <div className={styles.spellDescription}>
                  {getShortSpellDescription(spell)}
                </div>
                
                {isSelected && (
                  <div className={styles.spellSelectedIndicator}>
                    ✓ Выбрано (занимает 1 слот)
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Навигация */}
      <div className={styles.navigation}>
        <button onClick={onBack} className={styles.btnSecondary}>
          ← Назад: Навыки
        </button>
        <button onClick={handleNext} className={styles.btnPrimary}>
          Далее: Снаряжение →
        </button>
      </div>
    </div>
  );
}

export default Step4Spells;