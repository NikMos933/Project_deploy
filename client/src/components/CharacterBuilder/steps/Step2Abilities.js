import React from 'react';
import { useCharacterCalculations } from '../hooks/useCharacterCalculations';
// ИМПОРТИРУЕМ НУЖНЫЕ УТИЛИТЫ
import { 
  abilityNames, 
  calculateModifier, 
  formatModifier, 
  getAbilityDescription,
  getRecommendedAbilitiesForClass 
} from '../utils/abilityCalculations';
import styles from '../CharacterBuilder.module.css';

function Step2Abilities({ 
  character, 
  updateAbilityScore, 
  validationErrors, 
  setValidationErrors,
  onNext, 
  onBack 
}) {
  const { selectedRace, selectedClass } = useCharacterCalculations(character);

  // Используем утилиту для получения рекомендованных характеристик
  const recommendations = getRecommendedAbilitiesForClass(character.classIndex);

  // Получение бонуса расы для характеристики
  const getRaceBonus = (abilityKey) => {
    if (!selectedRace?.ability_bonuses) return 0;
    
    const abilityMap = {
      'str': 'strength',
      'dex': 'dexterity',
      'con': 'constitution',
      'int': 'intelligence',
      'wis': 'wisdom',
      'cha': 'charisma'
    };
    
    const engAbility = abilityMap[abilityKey];
    const bonus = selectedRace.ability_bonuses.find(
      b => b.ability_score.index === engAbility
    );
    
    return bonus?.bonus || 0;
  };

  // Получение итогового значения характеристики
  const getTotalScore = (abilityKey) => {
    const base = character.abilityScores[abilityKey] || 10;
    const bonus = getRaceBonus(abilityKey);
    return base + bonus;
  };

  // Валидация характеристик
  const handleNext = () => {
    const errors = [];
    const scores = character.abilityScores;
    
    // Проверка диапазона используя утилиту
    Object.entries(scores).forEach(([ability, score]) => {
      const numScore = parseInt(score);
      if (numScore < 3 || numScore > 20) {
        errors.push(`${abilityNames[ability]} должна быть от 3 до 20`);
      }
    });
    
    // Проверка что все характеристики заполнены
    const abilityKeys = Object.keys(abilityNames);
    abilityKeys.forEach(key => {
      if (!scores[key] && scores[key] !== 0) {
        errors.push(`Заполните значение ${abilityNames[key]}`);
      }
    });
    
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    setValidationErrors([]);
    onNext();
  };

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Шаг 2: Характеристики</h2>
      <p className={styles.stepDescription}>
        Распределите значения характеристик от 3 до 20.
        {selectedClass && ` Для класса ${selectedClass.name} важны: ${recommendations.primary.map(a => abilityNames[a]).join(', ')}.`}
      </p>

      {/* Подсказки */}
      {selectedClass && (
        <div className={styles.recommendationBox}>
          <h4>Рекомендации для {selectedClass.name}:</h4>
          <div className={styles.recommendationList}>
            <div className={styles.recommendationGroup}>
              <span className={styles.recommendationLabel}>Основные:</span>
              {recommendations.primary.map(ability => (
                <span key={ability} className={styles.recommendationItemPrimary}>
                  {abilityNames[ability]}
                </span>
              ))}
            </div>
            {recommendations.secondary.length > 0 && (
              <div className={styles.recommendationGroup}>
                <span className={styles.recommendationLabel}>Второстепенные:</span>
                {recommendations.secondary.map(ability => (
                  <span key={ability} className={styles.recommendationItemSecondary}>
                    {abilityNames[ability]}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Сетка характеристик */}
      <div className={styles.abilitiesGrid}>
        {Object.entries(abilityNames).map(([abilityKey, abilityName]) => {
          const baseScore = character.abilityScores[abilityKey] || 10;
          const raceBonus = getRaceBonus(abilityKey);
          const totalScore = getTotalScore(abilityKey);
          
          // ИСПОЛЬЗУЕМ УТИЛИТЫ для расчетов
          const modifier = calculateModifier(totalScore);
          const modifierStr = formatModifier(modifier);
          const description = getAbilityDescription(abilityKey); // Утилита!
          
          const isPrimary = recommendations.primary.includes(abilityKey);
          const isSecondary = recommendations.secondary.includes(abilityKey);
          
          return (
            <div 
              key={abilityKey}
              className={`${styles.abilityCard} 
                ${isPrimary ? styles.abilityCardPrimary : ''} 
                ${isSecondary ? styles.abilityCardSecondary : ''}`}
            >
              {/* Заголовок */}
              <div className={styles.abilityHeader}>
                <h3 className={styles.abilityName}>{abilityName}</h3>
                {isPrimary && <span className={styles.abilityBadgePrimary}>Основная</span>}
                {isSecondary && <span className={styles.abilityBadgeSecondary}>Вторая</span>}
              </div>
              
              {/* Значения */}
              <div className={styles.abilityValues}>
                <div className={styles.abilityScoreGroup}>
                  <label className={styles.abilityLabel}>Базовая</label>
                  <input
                    type="number"
                    className={styles.abilityInput}
                    value={baseScore}
                    min="3"
                    max="20"
                    onChange={(e) => updateAbilityScore(abilityKey, e.target.value)}
                  />
                </div>
                
                <div className={styles.abilityScoreGroup}>
                  <label className={styles.abilityLabel}>Бонус расы</label>
                  <div className={`${styles.abilityBonus} ${raceBonus > 0 ? styles.abilityBonusPositive : ''}`}>
                    {raceBonus > 0 ? `+${raceBonus}` : raceBonus}
                  </div>
                </div>
                
                <div className={styles.abilityScoreGroup}>
                  <label className={styles.abilityLabel}>Итог</label>
                  <div className={styles.abilityTotal}>
                    {totalScore}
                  </div>
                </div>
              </div>
              
              {/* Модификатор */}
              <div className={styles.abilityModifier}>
                <span className={styles.modifierLabel}>Модификатор:</span>
                <span className={`${styles.modifierValue} ${modifier >= 0 ? styles.modifierPositive : styles.modifierNegative}`}>
                  {modifierStr}
                </span>
              </div>
              
              {/* Описание */}
              <div className={styles.abilityDescription}>
                {description}
              </div>
            </div>
          );
        })}
      </div>

      {/* Навигация */}
      <div className={styles.navigation}>
        <button onClick={onBack} className={styles.btnSecondary}>
          ← Назад: Основная информация
        </button>
        <button onClick={handleNext} className={styles.btnPrimary}>
          Далее: Навыки →
        </button>
      </div>
    </div>
  );
}

export default Step2Abilities;