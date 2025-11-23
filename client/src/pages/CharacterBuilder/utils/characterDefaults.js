/**
 * ЗНАЧЕНИЯ ПО УМОЛЧАНИЮ
 * Стандартные данные для D&D 5e персонажа
 */

/**
 * Шаблон персонажа по умолчанию
 */
export const defaultCharacter = {
  // === БАЗОВАЯ ИНФОРМАЦИЯ ===
  name: '',
  classIndex: '',
  race: '',
  background: '',
  alignment: '',
  level: 1,
  experience: 0,

  // === ОСНОВНЫЕ ХАРАКТЕРИСТИКИ ===
  abilityScores: {
    str: 10,
    dex: 10,
    con: 10,
    int: 10,
    wis: 10,
    cha: 10
  },

  // === БОЕВЫЕ ХАРАКТЕРИСТИКИ ===
  armorClass: 10,
  initiative: 0,
  speed: 30,

  // === ЗДОРОВЬЕ ===
  maxHp: 10,
  hitPoints: 10,
  temporaryHp: 0,

  // === НАВЫКИ ===
  selectedSkills: [],

  // === ВЛАДЕНИЯ И ЯЗЫКИ ===
  proficiencies: '',
  languages: '',

  // === АТАКИ ===
  attacks: [],

  // === ЗАКЛИНАНИЯ ===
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

  // === СНАРЯЖЕНИЕ ===
  equipment: [],

  // === ЛИЧНОСТЬ ===
  personality: {
    traits: '',
    ideals: '',
    bonds: '',
    flaws: '',
    appearance: '',
    backstory: ''
  }
};

/**
 * Список навыков D&D 5e с привязкой к характеристикам
 */
export const skillsList = [
  { key: 'acrobatics', label: 'Акробатика', ability: 'dexterity' },
  { key: 'animalHandling', label: 'Дрессировка', ability: 'wisdom' },
  { key: 'arcana', label: 'Магия', ability: 'intelligence' },
  { key: 'athletics', label: 'Атлетика', ability: 'strength' },
  { key: 'deception', label: 'Обман', ability: 'charisma' },
  { key: 'history', label: 'История', ability: 'intelligence' },
  { key: 'insight', label: 'Проницательность', ability: 'wisdom' },
  { key: 'intimidation', label: 'Запугивание', ability: 'charisma' },
  { key: 'investigation', label: 'Расследование', ability: 'intelligence' },
  { key: 'medicine', label: 'Медицина', ability: 'wisdom' },
  { key: 'nature', label: 'Природа', ability: 'intelligence' },
  { key: 'perception', label: 'Внимание', ability: 'wisdom' },
  { key: 'performance', label: 'Исполнение', ability: 'charisma' },
  { key: 'persuasion', label: 'Убеждение', ability: 'charisma' },
  { key: 'religion', label: 'Религия', ability: 'intelligence' },
  { key: 'sleightOfHand', label: 'Ловкость рук', ability: 'dexterity' },
  { key: 'stealth', label: 'Скрытность', ability: 'dexterity' },
  { key: 'survival', label: 'Выживание', ability: 'wisdom' }
];

/**
 * Школы магии D&D 5e
 */
export const spellSchools = [
  'Абъюрация',
  'Вокация',
  'Вызывание',
  'Иллюзия',
  'Некромантия',
  'Ограждение',
  'Преобразование',
  'Прорицание'
];

/**
 * Типы урона D&D 5e
 */
export const damageTypes = [
  'Рубящий',
  'Колющий',
  'Дробящий',
  'Кислота',
  'Холод',
  'Огонь',
  'Сила',
  'Молния',
  'Некротика',
  'Яд',
  'Психика',
  'Излучение',
  'Звук',
  'Ледяной ветер'
];

/**
 * Размеры D&D 5e
 */
export const sizeCategories = [
  'Крошечный',
  'Малый',
  'Средний',
  'Большой',
  'Огромный',
  'Колоссальный'
];

/**
 * Предопределённые наборы характеристик (для примеров)
 */
export const abilityArrayExamples = {
  standard: [15, 14, 13, 12, 10, 8],
  high: [16, 15, 14, 13, 12, 10],
  low: [12, 11, 10, 9, 8, 7],
  balanced: [13, 13, 13, 12, 12, 11]
};

/**
 * Шаблоны для разных классов (основные характеристики)
 */
export const classTemplates = {
  'Воин': {
    str: 15,
    dex: 10,
    con: 14,
    int: 8,
    wis: 11,
    cha: 10
  },
  'Маг': {
    str: 8,
    dex: 10,
    con: 13,
    int: 16,
    wis: 11,
    cha: 10
  },
  'Рейнджер': {
    str: 13,
    dex: 15,
    con: 12,
    int: 10,
    wis: 14,
    cha: 8
  },
  'Рогу': {
    str: 8,
    dex: 16,
    con: 12,
    int: 14,
    wis: 11,
    cha: 10
  },
  'Жрец': {
    str: 10,
    dex: 10,
    con: 12,
    int: 10,
    wis: 16,
    cha: 13
  },
  'Друид': {
    str: 10,
    dex: 10,
    con: 13,
    int: 11,
    wis: 16,
    cha: 11
  },
  'Бард': {
    str: 8,
    dex: 13,
    con: 11,
    int: 12,
    wis: 10,
    cha: 16
  },
  'Монах': {
    str: 10,
    dex: 16,
    con: 12,
    int: 11,
    wis: 14,
    cha: 8
  },
  'Паладин': {
    str: 15,
    dex: 10,
    con: 13,
    int: 10,
    wis: 11,
    cha: 14
  },
  'Колдун': {
    str: 8,
    dex: 10,
    con: 13,
    int: 12,
    wis: 11,
    cha: 16
  },
  'Сорцерер': {
    str: 8,
    dex: 12,
    con: 14,
    int: 10,
    wis: 11,
    cha: 16
  }
};

/**
 * Соответствие спасбросков для разных классов
 */
export const savingThrowsByClass = {
  'Воин': ['Сила', 'Выносливость'],
  'Маг': ['Интеллект', 'Мудрость'],
  'Рейнджер': ['Сила', 'Ловкость'],
  'Рогу': ['Ловкость', 'Интеллект'],
  'Жрец': ['Мудрость', 'Харизма'],
  'Друид': ['Интеллект', 'Мудрость'],
  'Бард': ['Ловкость', 'Харизма'],
  'Монах': ['Сила', 'Ловкость'],
  'Паладин': ['Сила', 'Харизма'],
  'Колдун': ['Мудрость', 'Харизма'],
  'Сорцерер': ['Выносливость', 'Харизма']
};

/**
 * Здоровье по классам (за первый уровень)
 */
export const hpByClass = {
  'Воин': 12,
  'Паладин': 10,
  'Рейнджер': 10,
  'Рогу': 8,
  'Маг': 6,
  'Жрец': 8,
  'Друид': 8,
  'Монах': 8,
  'Колдун': 6,
  'Сорцерер': 6,
  'Бард': 8
};

/**
 * Общепопулярные комбинации предметов для разных классов
 */
export const defaultEquipmentByClass = {
  'Воин': [
    { name: 'Длинный меч', quantity: 1, weight: 3 },
    { name: 'Щит', quantity: 1, weight: 6 },
    { name: 'Кольчуга', quantity: 1, weight: 55 }
  ],
  'Маг': [
    { name: 'Посох', quantity: 1, weight: 4 },
    { name: 'Компоненты для заклинаний', quantity: 1, weight: 2 },
    { name: 'Одежда мага', quantity: 1, weight: 1 }
  ],
  'Рейнджер': [
    { name: 'Длинный лук', quantity: 1, weight: 2 },
    { name: 'Стрелы', quantity: 20, weight: 3 },
    { name: 'Кожаная броня', quantity: 1, weight: 10 }
  ],
  'Рогу': [
    { name: 'Короткий меч', quantity: 2, weight: 4 },
    { name: 'Арбалет', quantity: 1, weight: 3 },
    { name: 'Кожаная броня', quantity: 1, weight: 10 }
  ],
  'Жрец': [
    { name: 'Булава', quantity: 1, weight: 4 },
    { name: 'Щит', quantity: 1, weight: 6 },
    { name: 'Пластинчатая броня', quantity: 1, weight: 65 }
  ],
  'Бард': [
    { name: 'Рапира', quantity: 1, weight: 2 },
    { name: 'Лютня', quantity: 1, weight: 1 },
    { name: 'Кожаная броня', quantity: 1, weight: 10 }
  ]
};

/**
 * Сложности задач D&D 5e (для справки)
 */
export const difficultyClasses = {
  'Очень просто': 5,
  'Просто': 10,
  'Умеренно': 15,
  'Сложно': 20,
  'Очень сложно': 25,
  'Почти невозможно': 30
};

/**
 * Уровни опыта для повышения уровня
 */
export const experienceForLevel = [
  0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
  85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000
];

/**
 * Получение нужного опыта для следующего уровня
 * @param {number} currentLevel - текущий уровень
 * @returns {number} опыт нужный для следующего уровня
 */
export const getXPForNextLevel = (currentLevel) => {
  if (currentLevel >= 20) return 0;
  return experienceForLevel[currentLevel] || 0;
};
