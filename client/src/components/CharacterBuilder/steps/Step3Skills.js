import React from 'react';
import { useCharacterCalculations } from '../hooks/useCharacterCalculations';
// ИМПОРТИРУЕМ УТИЛИТЫ ДЛЯ НАВЫКОВ
import {
  calculateSkillBonus,
  getSkillDescription,
  getSkillName,
  isSkillAvailableForClass,
  getMaxSkillChoices
} from '../utils/skillCalculations';
import { abilityDisplayNames } from '../utils/skillCalculations';
import styles from '../CharacterBuilder.module.css';

// Импортируем данные
import skills from '../../../data/5e-SRD-Skills.json';

function Step3Skills({ 
  character, 
  updateCharacter, 
  validationErrors, 
  setValidationErrors,
  onNext, 
  onBack 
}) {
  const { selectedClass, profBonus } = useCharacterCalculations(character);
  
  // Используем утилиты
  const maxSkillChoices = getMaxSkillChoices(selectedClass);
  const selectedSkills = character.selectedSkills || [];

  // Обработчик выбора/отмены навыка
  const handleSkillToggle = (skillIndex) => {
    const current = [...selectedSkills];
    
    if (current.includes(skillIndex)) {
      // Удаляем если уже выбран
      updateCharacter({ 
        selectedSkills: current.filter(idx => idx !== skillIndex) 
      });
    } else if (current.length < maxSkillChoices) {
      // Добавляем если есть место
      updateCharacter({ 
        selectedSkills: [...current, skillIndex] 
      });
    }
  };

  // Валидация перед переходом дальше
  const handleNext = () => {
    const errors = [];
    
    // Проверка количества выбранных навыков
    if (maxSkillChoices > 0 && selectedSkills.length !== maxSkillChoices) {
      errors.push(`Выберите ровно ${maxSkillChoices} навыков. Выбрано: ${selectedSkills.length}`);
    }
    
    // Проверка что все выбранные навыки доступны
    selectedSkills.forEach(skillIndex => {
      if (!isSkillAvailableForClass(skillIndex, selectedClass)) {
        errors.push(`Навык "${getSkillName(skillIndex)}" недоступен для вашего класса`);
      }
    });
    
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    // Очищаем ошибки и переходим дальше
    setValidationErrors([]);
    onNext();
  };

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Шаг 3: Выберите навыки</h2>
      
      {/* Информация о классе */}
      {selectedClass && (
        <div className={styles.infoBox}>
          <h3>Информация о классе: {selectedClass.name}</h3>
          <p><strong>Максимум навыков:</strong> {maxSkillChoices}</p>
          <p><strong>Выбрано навыков:</strong> {selectedSkills.length} / {maxSkillChoices}</p>
          <p><strong>Бонус мастерства:</strong> +{profBonus}</p>
        </div>
      )}

      {/* Сообщения об ошибках */}
      {validationErrors.length > 0 && (
        <div className={styles.errorBox}>
          {validationErrors.map((error, index) => (
            <p key={index} className={styles.errorText}>⚠️ {error}</p>
          ))}
        </div>
      )}

      {/* Сетка навыков */}
      <div className={styles.skillsGrid}>
        {skills.map(skill => {
          // Используем утилиту для проверки доступности
          const isAvailable = isSkillAvailableForClass(skill.index, selectedClass);
          const isSelected = selectedSkills.includes(skill.index);
          
          // Используем утилиту для расчета бонуса
          const bonusData = calculateSkillBonus(skill.index, character, profBonus);
          console.log(skill.index, 'ability:', skill.ability_score?.index);

          // Используем утилиты для получения информации
          const abilityName = abilityDisplayNames[skill.ability_score?.index] || 'Мудрость';
          const skillDescription = getSkillDescription(skill.index);
          
          return (
            <div
              key={skill.index}
              className={`${styles.skillCard} 
                ${isSelected ? styles.skillSelected : ''} 
                ${!isAvailable ? styles.skillDisabled : ''}`}
              onClick={() => isAvailable && handleSkillToggle(skill.index)}
              style={{
                cursor: isAvailable ? 'pointer' : 'not-allowed',
                opacity: isAvailable ? 1 : 0.6
              }}
            >
              {/* Заголовок навыка */}
              <div className={styles.skillHeader}>
                <h4 className={styles.skillName}>{skill.name}</h4>
                <div className={styles.skillAbility}>
                  [{abilityName}]
                </div>
              </div>
              
              {/* Бонус */}
              <div className={styles.skillBonus}>
                <span className={styles.bonusTotal}>
                  {bonusData.total >= 0 ? `+${bonusData.total}` : bonusData.total}
                </span>
                <div className={styles.bonusBreakdown}>
                  <span className={styles.bonusPart}>
                    {bonusData.mod >= 0 ? `+${bonusData.mod}` : bonusData.mod} (харак.)
                  </span>
                  {isSelected && (
                    <span className={styles.bonusPart}>
                      +{profBonus} (маст.)
                    </span>
                  )}
                </div>
              </div>
              
              {/* Описание */}
              <div className={styles.skillDescription}>
                {skillDescription}
              </div>
              
              {/* Индикатор выбора */}
              {isSelected && (
                <div className={styles.selectedIndicator}>
                  ✓ Выбрано
                </div>
              )}
              
              {/* Индикатор недоступности */}
              {!isAvailable && (
                <div className={styles.unavailableIndicator}>
                  Недоступно для {selectedClass?.name || 'вашего класса'}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Навигация */}
      <div className={styles.navigation}>
        <button onClick={onBack} className={styles.btnSecondary}>
          ← Назад
        </button>
        <button onClick={handleNext} className={styles.btnPrimary}>
          Далее →
        </button>
      </div>
    </div>
  );
}

export default Step3Skills;