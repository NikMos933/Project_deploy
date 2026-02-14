import abilityScores from '../../../data/5e-SRD-Ability-Scores.json';

// Названия характеристик на русском
export const abilityNames = {
  str: 'Сила',
  dex: 'Ловкость',
  con: 'Телосложение',
  int: 'Интеллект',
  wis: 'Мудрость',
  cha: 'Харизма'
};

// Маппинг английских ключей
export const abilityKeyMap = {
  'strength': 'str',
  'dexterity': 'dex',
  'constitution': 'con',
  'intelligence': 'int',
  'wisdom': 'wis',
  'charisma': 'cha'
};

// Обратный маппинг
export const reverseAbilityKeyMap = {
  'str': 'strength',
  'dex': 'dexterity',
  'con': 'constitution',
  'int': 'intelligence',
  'wis': 'wisdom',
  'cha': 'charisma'
};

// Рассчет модификатора
export const calculateModifier = (score) => {
  return Math.floor((score - 10) / 2);
};

// Форматирование модификатора
export const formatModifier = (modifier) => {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`;
};

// Получение описания характеристики
export const getAbilityDescription = (abilityKey) => {
  const engAbility = reverseAbilityKeyMap[abilityKey];
  const ability = abilityScores.find(a => a.index === engAbility);
  return ability?.desc?.[0] || 'Описание отсутствует';
};

// Получение полного имени характеристики
export const getAbilityFullName = (abilityKey) => {
  const engAbility = reverseAbilityKeyMap[abilityKey];
  const ability = abilityScores.find(a => a.index === engAbility);
  return ability?.full_name || abilityNames[abilityKey] || abilityKey;
};

// Рекомендованные значения для классов
export const getRecommendedAbilitiesForClass = (classIndex) => {
  const recommendations = {
    'barbarian': { primary: ['str', 'con'], secondary: ['dex', 'wis'] },
    'fighter': { primary: ['str', 'dex'], secondary: ['con'] },
    'wizard': { primary: ['int'], secondary: ['con', 'dex'] },
    'rogue': { primary: ['dex'], secondary: ['cha', 'int'] },
    'cleric': { primary: ['wis'], secondary: ['str', 'con'] },
    'bard': { primary: ['cha'], secondary: ['dex', 'con'] },
    'paladin': { primary: ['str', 'cha'], secondary: ['con'] },
    'ranger': { primary: ['dex', 'wis'], secondary: ['con'] },
    'sorcerer': { primary: ['cha'], secondary: ['con'] },
    'warlock': { primary: ['cha'], secondary: ['con', 'dex'] },
    'druid': { primary: ['wis'], secondary: ['con', 'dex'] },
    'monk': { primary: ['dex', 'wis'], secondary: ['con'] },
  };
  
  return recommendations[classIndex] || { primary: [], secondary: [] };
};

// Расчет стоимости характеристик по системе пунктов
export const calculatePointCost = (score) => {
  const pointCosts = {
    8: 0,
    9: 1,
    10: 2,
    11: 3,
    12: 4,
    13: 5,
    14: 7,
    15: 9
  };
  
  return pointCosts[score] || 0;
};

// Проверка допустимого диапазона для 1 уровня
export const isValidLevel1Score = (score) => {
  return score >= 8 && score <= 15;
};

// Расчет суммы пунктов характеристик
export const calculateTotalPoints = (abilityScores, pointBuySystem = 'standard') => {
  const costs = {
    'standard': { // Стандартный массив: 15, 14, 13, 12, 10, 8
      8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9
    },
    'high': { // Высокое могущество
      8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9, 16: 11, 17: 14, 18: 17
    }
  };
  
  const costTable = costs[pointBuySystem] || costs.standard;
  
  return Object.values(abilityScores).reduce((total, score) => {
    return total + (costTable[score] || 0);
  }, 0);
};

// Генерация стандартного массива
export const generateStandardArray = () => {
  return [15, 14, 13, 12, 10, 8];
};

export const generatePriorityArray = () => {
  return [15, 14, 13, 12, 10, 8];
};

// Расчет базового AC
export const calculateBaseArmorClass = (dexModifier, hasArmor = false) => {
  if (hasArmor) {
    // С доспехами расчет сложнее
    return 10 + dexModifier;
  }
  
  // Без доспехов: 10 + модификатор ловкости
  return 10 + dexModifier;
};

// Расчет инициативы
export const calculateInitiative = (dexModifier, hasFeatBonus = false) => {
  let initiative = dexModifier;
  
  if (hasFeatBonus) {
    // Бонус от черты "Бдительность"
    initiative += 5;
  }
  
  return initiative;
};