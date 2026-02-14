import { useMemo } from 'react';
import abilityScores from '../../../data/5e-SRD-Ability-Scores.json';
import classes from '../../../data/5e-SRD-Classes.json';
import races from '../../../data/5e-SRD-Races.json';
import skills from '../../../data/5e-SRD-Skills.json';
import levels from '../../../data/5e-SRD-Levels.json';

export const useCharacterCalculations = (character) => {
  // Мемоизированные вычисления
  const calculations = useMemo(() => {
    // Находим выбранные данные
    const selectedClass = classes.find(c => c.index === character.classIndex);
    const selectedRace = races.find(r => r.name === character.race);
    const levelData = levels.find(l => 
      l.class?.index === selectedClass?.index && l.level === character.level
    );

    // Бонус мастерства
    const getProficiencyBonus = () => {
      if (character.level >= 17) return 6;
      if (character.level >= 13) return 5;
      if (character.level >= 9) return 4;
      if (character.level >= 5) return 3;
      return 2;
    };

    const profBonus = getProficiencyBonus();

    // Маппинг английских названий характеристик на русские ключи
    const abilityMap = {
      'strength': 'str',
      'dexterity': 'dex', 
      'constitution': 'con',
      'intelligence': 'int',
      'wisdom': 'wis',
      'charisma': 'cha'
    };

    // Функция расчета бонуса навыка (ИСПРАВЛЕННАЯ!)
    const calculateSkillBonus = (skillIndex) => {
      const skill = skills.find(s => s.index === skillIndex);
      if (!skill) return { mod: 0, prof: 0, total: 0 };
      
      // Получаем английское название характеристики из JSON
      const engAbility = skill.ability_score?.index || 'wisdom';
      // Преобразуем в русский ключ
      const rusAbility = abilityMap[engAbility] || 'wis';
      
      // Значение характеристики персонажа
      const abilityScore = character.abilityScores?.[rusAbility] || 10;
      
      // Модификатор
      const modifier = Math.floor((abilityScore - 10) / 2);
      
      // Владение навыком
      const isProficient = character.selectedSkills?.includes(skillIndex) || false;
      const proficiency = isProficient ? profBonus : 0;
      
      // Итог
      const total = modifier + proficiency;

      return { 
        mod: modifier, 
        prof: proficiency, 
        total,
        abilityIndex: rusAbility,
        abilityName: abilityScores.find(a => a.index === engAbility)?.name || 'Мудрость',
        isProficient
      };
    };

    // Доступные навыки для класса
    const getAvailableSkills = () => {
      if (!selectedClass?.proficiency_choices?.[0]?.from?.options) {
        return new Set();
      }
      
      return new Set(
        selectedClass.proficiency_choices[0].from.options
          .filter(option => option.item?.index?.startsWith('skill-'))
          .map(option => option.item.index.replace('skill-', ''))
      );
    };

    // Максимальное количество выбираемых навыков
    const maxSkillChoices = selectedClass?.proficiency_choices?.[0]?.choose || 0;

    // Является ли класс магическим
    const magicClasses = ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'warlock', 'paladin', 'ranger'];
    const isMagicClass = selectedClass && magicClasses.includes(selectedClass.index);

    // Скорость расы
    const getRaceSpeed = () => {
      if (selectedRace?.speed) {
        if (typeof selectedRace.speed === 'number') return selectedRace.speed;
        if (typeof selectedRace.speed === 'string') {
          const match = selectedRace.speed.match(/(\d+)/);
          return match ? parseInt(match[1]) : 30;
        }
      }
      return 30;
    };

    // Возвращаем все вычисленные значения
    return {
      selectedClass,
      selectedRace,
      levelData,
      profBonus,
      calculateSkillBonus,
      getAvailableSkills,
      maxSkillChoices,
      isMagicClass,
      getRaceSpeed,
      abilityMap
    };
  }, [character]); // Зависимость от character

  return calculations;
};