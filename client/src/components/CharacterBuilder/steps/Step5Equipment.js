import React, { useState, useEffect } from 'react';
import { useCharacterCalculations } from '../hooks/useCharacterCalculations';
// ИМПОРТИРУЕМ УТИЛИТЫ ДЛЯ СНАРЯЖЕНИЯ
import {
  getClassEquipment,
  parseEquipmentOption,
  getEquipmentName,
  getEquipmentWeight,
  getEquipmentCost,
  validateEquipmentSelection,
  createEquipmentSummary
} from '../utils/equipmentHelpers';
import styles from '../CharacterBuilder.module.css';

// Импорты данных
import equipment from '../../../data/5e-SRD-Equipment.json';

function Step5Equipment({ 
  character, 
  updateCharacter, 
  validationErrors, 
  setValidationErrors,
  onNext, 
  onBack 
}) {
  const { selectedClass } = useCharacterCalculations(character);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [selectedCategoryItems, setSelectedCategoryItems] = useState({});

  // Используем утилиту для получения снаряжения класса
  const equipmentData = getClassEquipment(selectedClass);
  const requiredEquipment = equipmentData.required;
  const equipmentOptions = equipmentData.options;

  // Инициализация состояния
  useEffect(() => {
    if (character.selectedEquipment) {
      // Восстанавливаем выбранное снаряжение
      const options = {};
      const categoryItems = {};
      
      character.selectedEquipment.forEach(selection => {
        const [optionIndex, choiceId, itemIndex] = selection.split('-');
        if (!options[optionIndex]) options[optionIndex] = new Set();
        options[optionIndex].add(choiceId);
        
        if (itemIndex) {
          categoryItems[`${optionIndex}-${choiceId}`] = itemIndex;
        }
      });
      
      setSelectedOptions(options);
      setSelectedCategoryItems(categoryItems);
    }
  }, [character.selectedEquipment]);

  // Обработчик выбора варианта
  const handleOptionSelect = (optionIndex, choiceId, categoryItemIndex = null) => {
    const newSelectedOptions = { ...selectedOptions };
    const newCategoryItems = { ...selectedCategoryItems };

    if (!newSelectedOptions[optionIndex]) {
      newSelectedOptions[optionIndex] = new Set();
    }

    if (newSelectedOptions[optionIndex].has(choiceId)) {
      // Отменяем выбор
      newSelectedOptions[optionIndex].delete(choiceId);
      delete newCategoryItems[`${optionIndex}-${choiceId}`];
    } else {
      // Выбираем вариант
      newSelectedOptions[optionIndex].add(choiceId);
      
      if (categoryItemIndex) {
        newCategoryItems[`${optionIndex}-${choiceId}`] = categoryItemIndex;
      }
    }

    setSelectedOptions(newSelectedOptions);
    setSelectedCategoryItems(newCategoryItems);

    // Сохраняем в состоянии персонажа
    const selectedEquipment = [];
    Object.keys(newSelectedOptions).forEach(optIndex => {
      newSelectedOptions[optIndex].forEach(choice => {
        const categoryItem = newCategoryItems[`${optIndex}-${choice}`];
        const selection = categoryItem 
          ? `${optIndex}-${choice}-${categoryItem}`
          : `${optIndex}-${choice}`;
        selectedEquipment.push(selection);
      });
    });

    updateCharacter({ selectedEquipment });
  };

  // Валидация с использованием утилиты
  const handleNext = () => {
    // Используем утилиту для валидации
    const errors = validateEquipmentSelection(character, selectedClass);
    
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    setValidationErrors([]);
    onNext();
  };

  // Используем утилиту для создания сводки
  const equipmentSummary = createEquipmentSummary(character, selectedClass);

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Шаг 5: Снаряжение</h2>
      
      {/* Информация о снаряжении */}
      <div className={styles.equipmentInfoBox}>
        <h3>Снаряжение класса: {selectedClass?.name || 'Не выбран'}</h3>
        <p>Обязательных предметов: {requiredEquipment.length}</p>
        <p>Вариантов выбора: {equipmentOptions.length}</p>
      </div>

      {/* Обязательное снаряжение */}
      {requiredEquipment.length > 0 && (
        <div className={styles.equipmentSection}>
          <h3>📦 Обязательное снаряжение</h3>
          <div className={styles.requiredEquipmentGrid}>
            {requiredEquipment.map((eq, idx) => {
              const item = equipment.find(e => e.index === eq.equipment?.index);
              if (!item) return null;
              
              return (
                <div key={idx} className={styles.requiredEquipmentCard}>
                  <div className={styles.equipmentCardHeader}>
                    <div className={styles.equipmentName}>
                      {/* Используем утилиты для информации */}
                      {getEquipmentName(eq.equipment.index)}
                      {eq.quantity > 1 && (
                        <span className={styles.equipmentQuantity}> ×{eq.quantity}</span>
                      )}
                    </div>
                    <div className={styles.equipmentWeight}>
                      {getEquipmentWeight(eq.equipment.index)}
                    </div>
                  </div>
                  
                  <div className={styles.equipmentDetails}>
                    <div className={styles.equipmentDetail}>
                      <span className={styles.detailLabel}>Стоимость:</span>
                      <span className={styles.detailValue}>
                        {getEquipmentCost(eq.equipment.index)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Варианты выбора */}
      {equipmentOptions.length > 0 && (
        <div className={styles.equipmentSection}>
          <h3>⚔️ Варианты оснащения</h3>
          
          {equipmentOptions.map((option, optionIndex) => {
            const chooseCount = option.choose || 1;
            const selectedCount = selectedOptions[optionIndex]?.size || 0;
            const choices = option.from?.options || [];
            
            return (
              <div key={optionIndex} className={styles.equipmentChoiceBlock}>
                <div className={styles.choiceHeader}>
                  <h4>Вариант {optionIndex + 1}</h4>
                  <div className={styles.choiceCounter}>
                    Выберите {chooseCount}. Выбрано: {selectedCount}
                  </div>
                </div>
                
                <div className={styles.choiceOptionsGrid}>
                  {choices.map((choice, choiceIndex) => {
                    const choiceId = String.fromCharCode(97 + choiceIndex);
                    // Используем утилиту для парсинга
                    const parsed = parseEquipmentOption(choice);
                    if (!parsed) return null;
                    
                    const isSelected = selectedOptions[optionIndex]?.has(choiceId) || false;
                    const selectedCategoryItem = selectedCategoryItems[`${optionIndex}-${choiceId}`];
                    
                    return (
                      <div
                        key={choiceIndex}
                        className={`${styles.choiceCard} ${isSelected ? styles.choiceCardSelected : ''}`}
                      >
                        <div className={styles.choiceLabel}>
                          {choiceId.toUpperCase()})
                        </div>
                        
                        <div className={styles.choiceContent}>
                          <div className={styles.choiceName}>{parsed.name}</div>
                          
                          {parsed.type === 'category' && (
                            <div className={styles.categorySelection}>
                              <select
                                className={styles.categorySelect}
                                value={selectedCategoryItem || ''}
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleOptionSelect(optionIndex, choiceId, e.target.value);
                                  }
                                }}
                              >
                                <option value="">-- Выберите предмет --</option>
                                {parsed.items.map((item, itemIdx) => (
                                  <option key={itemIdx} value={item.index}>
                                    {getEquipmentName(item.index)}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                          
                          <button
                            className={styles.choiceButton}
                            onClick={() => handleOptionSelect(optionIndex, choiceId)}
                          >
                            {isSelected ? '✓ Выбрано' : 'Выбрать'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Навигация */}
      <div className={styles.navigation}>
        <button onClick={onBack} className={styles.btnSecondary}>
          ← Назад: Заклинания
        </button>
        <button onClick={handleNext} className={styles.btnPrimary}>
          Далее: Личность →
        </button>
      </div>
    </div>
  );
}

export default Step5Equipment;