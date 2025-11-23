/**
 * ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
 * Для расчётов, преобразований и работы с файлами
 */

// === МАТЕМАТИЧЕСКИЕ РАСЧЁТЫ ===

/**
 * Расчёт модификатора характеристики по D&D 5e правилам
 * @param {number} score - значение характеристики (3-20)
 * @returns {number} модификатор (-4 до +5)
 */
export const getModifier = (score) => {
  const numScore = parseInt(score) || 10;
  return Math.floor((numScore - 10) / 2);
};

/**
 * Форматирование модификатора с знаком
 * @param {number} modifier - значение модификатора
 * @returns {string} форматированная строка (+3 или -2)
 */
export const formatModifier = (modifier) => {
  if (modifier >= 0) {
    return `+${modifier}`;
  }
  return `${modifier}`;
};

/**
 * Расчёт классовой сложности спасброска
 * @param {number} ability - модификатор характеристики
 * @param {number} proficiencyBonus - бонус владения
 * @returns {number} итоговая сложность спасброска
 */
export const calculateSavingThrow = (ability, proficiencyBonus = 0) => {
  return 8 + ability + proficiencyBonus;
};

/**
 * Расчёт пассивного умения
 * @param {number} abilityModifier - модификатор основной характеристики
 * @param {number} proficiency - бонус профессиональности (если есть)
 * @returns {number} пассивное значение умения
 */
export const calculatePassiveAbility = (abilityModifier, proficiency = 0) => {
  return 10 + abilityModifier + proficiency;
};

/**
 * Расчёт общего веса инвентаря
 * @param {Array} equipment - массив предметов с weight и quantity
 * @returns {number} общий вес в фунтах
 */
export const calculateTotalWeight = (equipment) => {
  if (!Array.isArray(equipment)) return 0;
  return equipment.reduce((total, item) => {
    const weight = parseFloat(item.weight) || 0;
    const quantity = parseInt(item.quantity) || 1;
    return total + (weight * quantity);
  }, 0);
};

/**
 * Преобразование фунтов в килограммы
 * @param {number} pounds - вес в фунтах
 * @returns {number} вес в килограммах
 */
export const poundsToKg = (pounds) => {
  return (pounds * 0.453592).toFixed(2);
};

/**
 * Получение бонуса владения по уровню
 * @param {number} level - уровень персонажа (1-20)
 * @returns {number} бонус владения (+2 до +6)
 */
export const getProficiencyBonus = (level) => {
  if (level < 5) return 2;
  if (level < 9) return 3;
  if (level < 13) return 4;
  if (level < 17) return 5;
  return 6;
};

/**
 * Получение уровня по опыту
 * @param {number} xp - количество опыта
 * @returns {number} уровень (1-20)
 */
export const getLevelFromXP = (xp) => {
  const experienceThresholds = [
    0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
    85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000
  ];
  
  for (let i = experienceThresholds.length - 1; i >= 0; i--) {
    if (xp >= experienceThresholds[i]) {
      return i + 1;
    }
  }
  return 1;
};

// === РАБОТА С ФАЙЛАМИ ===

/**
 * Скачивание персонажа в JSON формате
 * @param {Object} character - объект персонажа
 * @param {string} filename - имя файла (опционально)
 */
export const downloadCharacterJSON = (character, filename = null) => {
  const finalFilename = filename || `${character.name || 'character'}.json`;
  const json = JSON.stringify(character, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = finalFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Загрузка персонажа из JSON файла
 * @param {File} file - файл для загрузки
 * @returns {Promise} промис с данными персонажа
 */
export const loadCharacterJSON = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Файл не выбран'));
      return;
    }

    if (!file.name.endsWith('.json')) {
      reject(new Error('Пожалуйста, выберите JSON файл'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (!data.name) {
          reject(new Error('Неверный формат файла: отсутствует имя персонажа'));
          return;
        }
        resolve(data);
      } catch (error) {
        reject(new Error(`Ошибка при парсинге JSON: ${error.message}`));
      }
    };
    reader.onerror = () => reject(new Error('Ошибка при чтении файла'));
    reader.onabort = () => reject(new Error('Загрузка файла отменена'));
    reader.readAsText(file);
  });
};

/**
 * Экспортирование персонажа в CSV формат (для таблиц)
 * @param {Object} character - объект персонажа
 * @returns {string} CSV строка
 */
export const exportCharacterToCSV = (character) => {
  const lines = [
    ['Параметр', 'Значение'],
    ['Имя', character.name],
    ['Класс', character.class || character.classIndex],
    ['Раса', character.race],
    ['Уровень', character.level],
    ['Мировоззрение', character.alignment],
    ['ХП', `${character.currentHp || character.hitPoints}/${character.maxHp || 10}`],
    ['КБ', character.armorClass || 10],
    ['Инициатива', character.initiative || 0]
  ];
  return lines.map(line => line.map(cell => `"${cell}"`).join(',')).join('\n');
};

// === ВАЛИДАЦИЯ ДАННЫХ ===

/**
 * Проверка валидности характеристики
 * @param {number} score - значение характеристики
 * @returns {boolean} true если валидна
 */
export const isValidAbilityScore = (score) => {
  const num = parseInt(score);
  return num >= 3 && num <= 20;
};

/**
 * Проверка валидности персонажа (основные поля)
 * @param {Object} character - объект персонажа
 * @returns {Object} объект с ошибками { isValid: boolean, errors: Array }
 */
export const validateCharacter = (character) => {
  const errors = [];

  if (!character.name || character.name.trim() === '') {
    errors.push('Имя персонажа не может быть пустым');
  }

  if (!character.class && !character.classIndex) {
    errors.push('Класс персонажа не может быть пустым');
  }

  if (!character.race || character.race.trim() === '') {
    errors.push('Раса персонажа не может быть пустой');
  }

  if (!isValidAbilityScore(character.strength)) {
    errors.push('Сила должна быть от 3 до 20');
  }

  if (!isValidAbilityScore(character.dexterity)) {
    errors.push('Ловкость должна быть от 3 до 20');
  }

  if (!isValidAbilityScore(character.constitution)) {
    errors.push('Выносливость должна быть от 3 до 20');
  }

  if (!isValidAbilityScore(character.intelligence)) {
    errors.push('Интеллект должен быть от 3 до 20');
  }

  if (!isValidAbilityScore(character.wisdom)) {
    errors.push('Мудрость должна быть от 3 до 20');
  }

  if (!isValidAbilityScore(character.charisma)) {
    errors.push('Харизма должна быть от 3 до 20');
  }

  if (character.maxHp && character.maxHp < 1) {
    errors.push('Максимум ПЗ должен быть больше 0');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// === ФОРМАТИРОВАНИЕ И ПРЕОБРАЗОВАНИЕ ===

/**
 * Форматирование имени персонажа для URL
 * @param {string} name - имя персонажа
 * @returns {string} безопасное имя для URL
 */
export const formatNameForURL = (name) => {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');
};

/**
 * Форматирование даты в читаемый вид
 * @param {Date} date - дата
 * @returns {string} форматированная дата
 */
export const formatDate = (date) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year} ${hours}:${minutes}`;
};

/**
 * Получение текущей даты в ISO формате
 * @returns {string} дата в формате YYYY-MM-DD
 */
export const getCurrentDate = () => {
  return new Date().toISOString().split('T')[0];
};

// === КОПИРОВАНИЕ И КЛОНИРОВАНИЕ ===

/**
 * Глубокое копирование объекта
 * @param {Object} obj - объект для копирования
 * @returns {Object} копия объекта
 */
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Копирование персонажа
 * @param {Object} character - персонаж для копирования
 * @param {string} newName - новое имя (опционально)
 * @returns {Object} копия персонажа
 */
export const cloneCharacter = (character, newName = null) => {
  const cloned = deepClone(character);
  if (newName) {
    cloned.name = `${newName} (копия)`;
  } else {
    cloned.name = `${character.name} (копия)`;
  }
  return cloned;
};

// === ЛОГИРОВАНИЕ И ОТЛАДКА ===

/**
 * Логирование действий персонажа
 * @param {string} action - описание действия
 * @param {Object} data - данные действия
 */
export const logAction = (action, data = {}) => {
  const timestamp = formatDate(new Date());
  console.log(`[${timestamp}] ${action}`, data);
};

/**
 * Получение статистики персонажа для отладки
 * @param {Object} character - персонаж
 * @returns {Object} статистика
 */
export const getCharacterStats = (character) => {
  return {
    name: character.name,
    class: character.class || character.classIndex,
    level: character.level,
    totalAbilities: (
      getModifier(character.strength) +
      getModifier(character.dexterity) +
      getModifier(character.constitution) +
      getModifier(character.intelligence) +
      getModifier(character.wisdom) +
      getModifier(character.charisma)
    ),
    skillsCount: Object.values(character.skills || {}).filter(s => s.proficient).length,
    attacksCount: character.attacks?.length || 0,
    spellsCount: character.spells?.length || 0,
    equipmentCount: character.equipment?.length || 0,
    totalWeight: calculateTotalWeight(character.equipment || [])
  };
};
