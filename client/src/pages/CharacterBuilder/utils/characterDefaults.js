/**
 * ЗНАЧЕНИЯ ПО УМОЛЧАНИЮ
 * Стандартные данные для D&D 5e персонажа
 */

/**
 * Список классов D&D 5e
 */
export const classes = [
  'Воин',
  'Паладин',
  'Рейнджер',
  'Рогу',
  'Маг',
  'Жрец',
  'Друид',
  'Чёрный страж',
  'Монах',
  'Колдун',
  'Сорсерер',
  'Бард'
];

/**
 * Список рас D&D 5e
 */
export const races = [
  'Человек',
  'Эльф',
  'Дварф',
  'Полуорк',
  'Полуэльф',
  'Гномик',
  'Полулинг',
  'Тифлинг',
  'Драконорождённый',
  'Гноллоид'
];

/**
 * Список мировоззрений D&D 5e
 */
export const alignments = [
  'Законный Добрый',
  'Нейтральный Добрый',
  'Хаотичный Добрый',
  'Законный Нейтральный',
  'Истинный Нейтральный',
  'Хаотичный Нейтральный',
  'Законный Злой',
  'Нейтральный Злой',
  'Хаотичный Злой'
];

/**
 * Список всех навыков D&D 5e с привязкой к характеристикам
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
 * Шаблон персонажа по умолчанию
 */
export const defaultCharacter = {
  // === БАЗОВАЯ ИНФОРМАЦИЯ ===
  name: '',
  class: 'Воин',
  race: 'Человек',
  background: '',
  alignment: 'Нейтральный',
  level: 1,
  experiencePoints: 0,
  playerName: '',

  // === ОСНОВНЫЕ ХАРАКТЕРИСТИКИ ===
  strength: 10,
  dexterity: 10,
  constitution: 10,
  intelligence: 10,
  wisdom: 10,
  charisma: 10,

  // === БОЕВЫЕ ХАРАКТЕРИСТИКИ ===
  armorClass: 10,
  initiative: 0,
  speed: 30,
  proficiencyBonus: 2,

  // === ЗДОРОВЬЕ ===
  maxHp: 10,
  currentHp: 10,
  temporaryHp: 0,

  // === НАВЫКИ ===
  skills: {
    acrobatics: { proficient: false, value: 0 },
    animalHandling: { proficient: false, value: 0 },
    arcana: { proficient: false, value: 0 },
    athletics: { proficient: false, value: 0 },
    deception: { proficient: false, value: 0 },
    history: { proficient: false, value: 0 },
    insight: { proficient: false, value: 0 },
    intimidation: { proficient: false, value: 0 },
    investigation: { proficient: false, value: 0 },
    medicine: { proficient: false, value: 0 },
    nature: { proficient: false, value: 0 },
    perception: { proficient: false, value: 0 },
    performance: { proficient: false, value: 0 },
    persuasion: { proficient: false, value: 0 },
    religion: { proficient: false, value: 0 },
    sleightOfHand: { proficient: false, value: 0 },
    stealth: { proficient: false, value: 0 },
    survival: { proficient: false, value: 0 }
  },

  // === ВЛАДЕНИЯ И ЯЗЫКИ ===
  proficiencies: '',
  languages: '',

  // === АТАКИ ===
  attacks: [
    { name: '', bonus: '', damage: '', type: '' }
  ],

  // === ЗАКЛИНАНИЯ ===
  spells: [
    { name: '', level: '', school: '', prepared: false }
  ],
  spellModifier: '+0',
  spellDC: 10,

  // === СНАРЯЖЕНИЕ ===
  equipment: [
    { name: '', quantity: '', weight: '' }
  ],

  // === СПОСОБНОСТИ ===
  abilities: [
    { name: '', description: '' }
  ],

  // === ЛИЧНОСТЬ ===
  traits: '',
  ideals: '',
  bonds: '',
  flaws: '',

  // === ВНЕШНОСТЬ ===
  age: '',
  height: '',
  weight: '',
  eyes: '',
  skin: '',
  hair: '',

  // === ОПИСАНИЕ ===
  appearance: '',
  backstory: '',
  alliesOrganizations: '',
  treasures: '',
  features: '',

  // === СПАСБРОСКИ ПРОТИВ СМЕРТИ ===
  deathSaves: {
    successes: 0,
    failures: 0
  }
};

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
    strength: 15,
    dexterity: 10,
    constitution: 14,
    intelligence: 8,
    wisdom: 11,
    charisma: 10
  },
  'Маг': {
    strength: 8,
    dexterity: 10,
    constitution: 13,
    intelligence: 16,
    wisdom: 11,
    charisma: 10
  },
  'Рейнджер': {
    strength: 13,
    dexterity: 15,
    constitution: 12,
    intelligence: 10,
    wisdom: 14,
    charisma: 8
  },
  'Рогу': {
    strength: 8,
    dexterity: 16,
    constitution: 12,
    intelligence: 14,
    wisdom: 11,
    charisma: 10
  },
  'Жрец': {
    strength: 10,
    dexterity: 10,
    constitution: 12,
    intelligence: 10,
    wisdom: 16,
    charisma: 13
  },
  'Друид': {
    strength: 10,
    dexterity: 10,
    constitution: 13,
    intelligence: 11,
    wisdom: 16,
    charisma: 11
  },
  'Бард': {
    strength: 8,
    dexterity: 13,
    constitution: 11,
    intelligence: 12,
    wisdom: 10,
    charisma: 16
  },
  'Монах': {
    strength: 10,
    dexterity: 16,
    constitution: 12,
    intelligence: 11,
    wisdom: 14,
    charisma: 8
  }
};

/**
 * Соответствие модификаторов спасбросков для разных классов
 */
export const savingThrowsByClass = {
  'Воин': ['strength', 'constitution'],
  'Маг': ['intelligence', 'wisdom'],
  'Рейнджер': ['strength', 'dexterity'],
  'Рогу': ['dexterity', 'intelligence'],
  'Жрец': ['wisdom', 'charisma'],
  'Друид': ['intelligence', 'wisdom'],
  'Бард': ['dexterity', 'charisma'],
  'Монах': ['strength', 'dexterity']
};

/**
 * Здоровье по классам и уровню (для быстрого расчёта)
 * { class: { level: hp } }
 */
export const hpByClassLevel = {
  'Воин': { 1: 12, 2: 19, 3: 26, 4: 33, 5: 40 },
  'Маг': { 1: 6, 2: 10, 3: 14, 4: 18, 5: 22 },
  'Рейнджер': { 1: 10, 2: 16, 3: 22, 4: 28, 5: 34 },
  'Жрец': { 1: 8, 2: 14, 3: 20, 4: 26, 5: 32 },
  'Бард': { 1: 8, 2: 14, 3: 20, 4: 26, 5: 32 }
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
  0,      // уровень 1
  300,    // уровень 2
  900,    // уровень 3
  2700,   // уровень 4
  6500,   // уровень 5
  14000,  // уровень 6
  23000,  // уровень 7
  34000,  // уровень 8
  48000,  // уровень 9
  64000,  // уровень 10
  85000,  // уровень 11
  100000, // уровень 12
  120000, // уровень 13
  140000, // уровень 14
  165000, // уровень 15
  195000, // уровень 16
  225000, // уровень 17
  265000, // уровень 18
  305000, // уровень 19
  355000  // уровень 20
];

/**
 * Получение уровня по опыту
 * @param {number} xp - количество опыта
 * @returns {number} уровень (1-20)
 */
export const getLevelFromXP = (xp) => {
  for (let i = experienceForLevel.length - 1; i >= 0; i--) {
    if (xp >= experienceForLevel[i]) {
      return i + 1;
    }
  }
  return 1;
};

/**
 * Получение нужного опыта до следующего уровня
 * @param {number} currentLevel - текущий уровень
 * @returns {number} опыт нужный для следующего уровня
 */
export const getXPForNextLevel = (currentLevel) => {
  if (currentLevel >= 20) return 0;
  return experienceForLevel[currentLevel];
};

/**
 * Получение бонуса владения по уровню
 * @param {number} level - уровень персонажа
 * @returns {number} бонус владения
 */
export const getProficiencyBonus = (level) => {
  if (level < 5) return 2;
  if (level < 9) return 3;
  if (level < 13) return 4;
  if (level < 17) return 5;
  return 6;
};