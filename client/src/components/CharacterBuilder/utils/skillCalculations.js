// components/CharacterBuilder/utils/skillCalculations.js
import skills from '../../../data/5e-SRD-Skills.json';
import abilityScores from '../../../data/5e-SRD-Ability-Scores.json';

// Маппинг английских названий характеристик на русские ключи
const abilityMap = {
  'strength': 'str',
  'dexterity': 'dex', 
  'constitution': 'con',
  'intelligence': 'int',
  'wisdom': 'wis',
  'charisma': 'cha'
};

// Обратный маппинг
const reverseAbilityMap = {
  'str': 'strength',
  'dex': 'dexterity',
  'con': 'constitution',
  'int': 'intelligence',
  'wis': 'wisdom',
  'cha': 'charisma'
};

// Названия характеристик на русском
export const abilityDisplayNames = {
  'str': 'Сила',
  'dex': 'Ловкость', 
  'con': 'Телосложение',
  'int': 'Интеллект',
  'wis': 'Мудрость',
  'cha': 'Харизма'
};

// Получение модификатора характеристики
export const getAbilityModifier = (score) => {
  return Math.floor((score - 10) / 2);
};

// Форматирование модификатора
export const formatModifier = (modifier) => {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`;
};

// Расчет бонуса мастерства по уровню
export const getProficiencyBonus = (level) => {
  if (level >= 17) return 6;
  if (level >= 13) return 5;
  if (level >= 9) return 4;
  if (level >= 5) return 3;
  return 2;
};

// Основная функция расчета бонуса навыка
export const calculateSkillBonus = (skillIndex, character, profBonus) => {
  // Находим навык в данных
  const skill = skills.find(s => s.index === skillIndex);
  if (!skill) {
    return { 
      mod: 0, 
      prof: 0, 
      total: 0,
      abilityIndex: 'wis',
      abilityName: 'Мудрость',
      isProficient: false
    };
  }
  
  // Получаем характеристику для этого навыка
  const engAbility = skill.ability_score?.index || 'wisdom';
  const rusAbility = abilityMap[engAbility] || 'wis';
  
  // Получаем значение характеристики персонажа
  const abilityScore = character.abilityScores?.[rusAbility] || 10;
  
  // Вычисляем модификатор
  const modifier = getAbilityModifier(abilityScore);
  
  // Проверяем владение навыком
  const isProficient = character.selectedSkills?.includes(skillIndex) || false;
  const proficiency = isProficient ? profBonus : 0;
  
  // Итоговый бонус
  const total = modifier + proficiency;
  
  // Получаем русское название характеристики
  const abilityName = abilityScores.find(a => a.index === engAbility)?.name || 'Мудрость';
  
  return { 
    mod: modifier, 
    prof: proficiency, 
    total,
    abilityIndex: rusAbility,
    abilityName,
    isProficient
  };
};

// Получение описания навыка
export const getSkillDescription = (skillIndex) => {
  const skill = skills.find(s => s.index === skillIndex);
  return skill?.desc?.[0] || 'Описание отсутствует';
};

// Получение названия навыка
export const getSkillName = (skillIndex) => {
  const skill = skills.find(s => s.index === skillIndex);
  return skill?.name || skillIndex;
};

// Получение всех навыков сгруппированных по характеристикам
export const getSkillsByAbility = () => {
  const skillsByAbility = {
    str: [],
    dex: [],
    con: [],
    int: [],
    wis: [],
    cha: []
  };
  
  skills.forEach(skill => {
    const engAbility = skill.ability_score?.index || 'wisdom';
    const rusAbility = abilityMap[engAbility] || 'wis';
    
    if (skillsByAbility[rusAbility]) {
      skillsByAbility[rusAbility].push({
        index: skill.index,
        name: skill.name,
        description: skill.desc?.[0] || ''
      });
    }
  });
  
  return skillsByAbility;
};

// Проверка, является ли навык доступным для класса
export const isSkillAvailableForClass = (skillIndex, selectedClass) => {
  if (!selectedClass?.proficiency_choices?.[0]?.from?.options) {
    return false;
  }
  
  const availableSkills = new Set(
    selectedClass.proficiency_choices[0].from.options
      .filter(option => option.item?.index?.startsWith('skill-'))
      .map(option => option.item.index.replace('skill-', ''))
  );
  
  return availableSkills.has(skillIndex);
};

// Получение всех доступных навыков для класса
export const getAvailableSkillsForClass = (selectedClass) => {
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
export const getMaxSkillChoices = (selectedClass) => {
  return selectedClass?.proficiency_choices?.[0]?.choose || 0;
};