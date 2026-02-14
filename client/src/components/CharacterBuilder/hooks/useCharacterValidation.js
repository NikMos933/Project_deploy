import { useMemo } from 'react';
import classes from '../../../data/5e-SRD-Classes.json';
import races from '../../../data/5e-SRD-Races.json';
import backgrounds from '../../../data/5e-SRD-Backgrounds.json';
import alignments from '../../../data/5e-SRD-Alignments.json';

export const useCharacterValidation = (character, selectedClass) => {
  const validation = useMemo(() => {
    const errors = [];
    const warnings = [];
    
    // ===== ШАГ 1: Основная информация =====
    const validateStep1 = () => {
      const stepErrors = [];
      
      if (!character.name?.trim()) {
        stepErrors.push('Введите имя персонажа');
      } else if (character.name.length > 50) {
        stepErrors.push('Имя персонажа не должно превышать 50 символов');
      }
      
      if (!character.race) {
        stepErrors.push('Выберите расу');
      }
      
      if (!character.background) {
        stepErrors.push('Выберите происхождение');
      }
      
      if (!character.classIndex) {
        stepErrors.push('Выберите класс');
      }
      
      if (!character.alignment) {
        stepErrors.push('Выберите мировоззрение');
      }
      
      // Проверка уровня
      const level = parseInt(character.level) || 1;
      if (level < 1 || level > 20) {
        stepErrors.push('Уровень должен быть от 1 до 20');
      }
      
      return stepErrors;
    };
    
    // ===== ШАГ 2: Характеристики =====
    const validateStep2 = () => {
      const stepErrors = [];
      const scores = character.abilityScores || {};
      
      const abilityKeys = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
      
      abilityKeys.forEach(key => {
        const score = parseInt(scores[key]) || 0;
        
        if (score < 3) {
          stepErrors.push(`${getAbilityName(key)} не может быть меньше 3`);
        }
        
        if (score > 20) {
          stepErrors.push(`${getAbilityName(key)} не может быть больше 20`);
        }
        
        if (score === 0) {
          stepErrors.push(`Заполните значение ${getAbilityName(key)}`);
        }
        
        // Проверка на стандартный массив (27 пунктов)
        if (score > 15 && character.level === 1) {
          warnings.push(`${getAbilityName(key)} ${score} - высокое значение для 1 уровня`);
        }
      });
      
      // Проверка суммарных пунктов
      const totalPoints = abilityKeys.reduce((sum, key) => {
        return sum + (parseInt(scores[key]) || 10);
      }, 0);
      
      if (totalPoints > 90) {
        warnings.push(`Сумма характеристик ${totalPoints} - выше среднего`);
      }
      
      return stepErrors;
    };
    
    // ===== ШАГ 3: Навыки =====
    const validateStep3 = () => {
      const stepErrors = [];
      
      if (!selectedClass) {
        return stepErrors;
      }
      
      const maxSkillChoices = selectedClass?.proficiency_choices?.[0]?.choose || 0;
      const selectedSkills = character.selectedSkills || [];
      
      if (maxSkillChoices > 0 && selectedSkills.length !== maxSkillChoices) {
        stepErrors.push(`Выберите ровно ${maxSkillChoices} навыков. Выбрано: ${selectedSkills.length}`);
      }
      
      // Проверка дубликатов
      const uniqueSkills = new Set(selectedSkills);
      if (uniqueSkills.size !== selectedSkills.length) {
        stepErrors.push('Обнаружены повторяющиеся навыки');
      }
      
      return stepErrors;
    };
    
    // ===== ШАГ 4: Заклинания =====
    const validateStep4 = () => {
      const stepWarnings = [];
      
      if (!selectedClass) {
        return stepWarnings;
      }
      
      const magicClasses = ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'warlock', 'paladin', 'ranger'];
      const isMagicClass = magicClasses.includes(selectedClass.index);
      
      if (!isMagicClass) {
        return stepWarnings;
      }
      
      const selectedCantrips = character.selectedCantrips || [];
      const selectedSpells = character.selectedSpells || [];
      
      if (selectedCantrips.length === 0) {
        stepWarnings.push('Рекомендуется выбрать хотя бы один заговор');
      }
      
      if (selectedCantrips.length > 4) {
        stepWarnings.push('Много заговоров (обычно 2-3 на 1 уровне)');
      }
      
      if (selectedSpells.length === 0) {
        stepWarnings.push('Рекомендуется выбрать хотя бы одно заклинание 1 уровня');
      }
      
      return stepWarnings;
    };
    
    // ===== ШАГ 5: Снаряжение =====
    const validateStep5 = () => {
      const stepErrors = [];
      const stepWarnings = [];
      
      if (!selectedClass) {
        return { errors: stepErrors, warnings: stepWarnings };
      }
      
      const equipmentOptions = selectedClass.starting_equipment_options || [];
      const selectedEquipment = character.selectedEquipment || [];
      
      // Проверка выбора в каждом варианте
      equipmentOptions.forEach((option, index) => {
        const chooseCount = option.choose || 1;
        
        // Подсчет выбранных вариантов для этого пункта
        const selectedInOption = selectedEquipment.filter(item => {
          return item.startsWith(`${index}-`);
        }).length;
        
        if (selectedInOption !== chooseCount) {
          stepErrors.push(`В варианте ${index + 1} нужно выбрать ровно ${chooseCount}`);
        }
      });
      
      return { errors: stepErrors, warnings: stepWarnings };
    };
    
    // ===== ШАГ 6: Личность =====
    const validateStep6 = () => {
      const stepWarnings = [];
      const personality = character.personality || {};
      
      // Проверка длины текста
      const fields = [
        { key: 'traits', max: 500, name: 'Черты характера' },
        { key: 'ideals', max: 300, name: 'Идеалы' },
        { key: 'bonds', max: 300, name: 'Привязанности' },
        { key: 'flaws', max: 300, name: 'Слабости' },
        { key: 'appearance', max: 400, name: 'Внешность' },
        { key: 'backstory', max: 2000, name: 'Предыстория' }
      ];
      
      fields.forEach(field => {
        const text = personality[field.key] || '';
        if (text.length > field.max) {
          stepWarnings.push(`${field.name} превышает ${field.max} символов (${text.length})`);
        }
      });
      
      return stepWarnings;
    };
    
    // ===== ФИНАЛЬНАЯ валидация для сохранения =====
    const validateForSave = () => {
      const saveErrors = [];
      const saveWarnings = [];
      
      // Обязательные поля
      if (!character.name?.trim()) {
        saveErrors.push('Имя персонажа обязательно');
      }
      
      if (!character.classIndex) {
        saveErrors.push('Класс обязателен');
      }
      
      if (!character.race) {
        saveErrors.push('Раса обязательна');
      }
      
      // Проверка характеристик
      const abilityKeys = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
      const invalidAbilities = abilityKeys.filter(key => {
        const score = parseInt(character.abilityScores?.[key]) || 0;
        return score < 3 || score > 20;
      });
      
      if (invalidAbilities.length > 0) {
        saveErrors.push('Характеристики должны быть в диапазоне 3-20');
      }
      
      // Проверка HP
      if (character.hitPoints <= 0 && character.level > 0) {
        saveWarnings.push('HP персонажа равно 0 или меньше');
      }
      
      return { errors: saveErrors, warnings: saveWarnings };
    };
    
    // Вспомогательные функции
    const getAbilityName = (key) => {
      const names = {
        'str': 'Сила',
        'dex': 'Ловкость',
        'con': 'Телосложение',
        'int': 'Интеллект',
        'wis': 'Мудрость',
        'cha': 'Харизма'
      };
      return names[key] || key;
    };
    
    return {
      validateStep1,
      validateStep2,
      validateStep3,
      validateStep4,
      validateStep5,
      validateStep6,
      validateForSave,
      
      // Текущие ошибки и предупреждения
      currentErrors: errors,
      currentWarnings: warnings
    };
  }, [character, selectedClass]);
  
  return validation;
};