import spells from '../../../data/5e-SRD-Spells.json';

// Проверка, является ли класс магическим
export const isMagicClass = (classIndex) => {
  const magicClasses = [
    'wizard', 'sorcerer', 'cleric', 'druid', 
    'bard', 'warlock', 'paladin', 'ranger'
  ];
  
  return magicClasses.includes(classIndex);
};

// Получение заклинаний для класса
export const getSpellsForClass = (classIndex) => {
  if (!classIndex) return [];
  
  return spells.filter(spell => 
    spell.classes?.some(cls => cls.index === classIndex)
  );
};

// Фильтрация заклинаний по уровню
export const filterSpellsByLevel = (spellsList, level) => {
  if (level === 0) {
    return spellsList.filter(spell => spell.level === 0); // Заговоры
  }
  
  return spellsList.filter(spell => spell.level === level);
};

// Получение полного описания заклинания
export const getSpellFullDescription = (spell) => {
  if (!spell) return 'Описание отсутствует';
  
  let description = '';
  
  if (spell.desc && Array.isArray(spell.desc)) {
    description = spell.desc.join(' ');
  }
  
  // Добавляем детали
  const details = [];
  
  if (spell.components) {
    const comps = spell.components.join(', ');
    details.push(`Компоненты: ${comps}`);
  }
  
  if (spell.material) {
    details.push(`Материалы: ${spell.material}`);
  }
  
  if (spell.range) {
    details.push(`Дистанция: ${spell.range}`);
  }
  
  if (spell.duration) {
    details.push(`Длительность: ${spell.duration}`);
  }
  
  if (spell.casting_time) {
    details.push(`Время накладывания: ${spell.casting_time}`);
  }
  
  if (spell.concentration === true) {
    details.push(`Концентрация: да`);
  }
  
  if (spell.ritual === true) {
    details.push(`Ритуал: да`);
  }
  
  if (details.length > 0) {
    description += `\n\n${details.join(' | ')}`;
  }
  
  return description;
};

// Сокращенное описание заклинания
export const getShortSpellDescription = (spell, maxLength = 150) => {
  const fullDesc = getSpellFullDescription(spell);
  
  if (fullDesc.length <= maxLength) {
    return fullDesc;
  }
  
  return fullDesc.substring(0, maxLength) + '...';
};

// Получение школы магии
export const getSpellSchool = (spell) => {
  return spell.school?.name || 'Не указана';
};

// Группировка заклинаний по школе
export const groupSpellsBySchool = (spellsList) => {
  const grouped = {};
  
  spellsList.forEach(spell => {
    const school = getSpellSchool(spell);
    
    if (!grouped[school]) {
      grouped[school] = [];
    }
    
    grouped[school].push(spell);
  });
  
  return grouped;
};

// Проверка доступности заклинания для уровня
export const isSpellAvailableForLevel = (spellLevel, characterLevel) => {
  if (spellLevel === 0) return true; // Заговоры всегда доступны
  
  // Максимальный уровень заклинаний зависит от уровня персонажа
  const maxSpellLevelByCharLevel = {
    1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5,
    10: 5, 11: 6, 12: 6, 13: 7, 14: 7, 15: 8, 16: 8, 17: 9, 18: 9, 19: 9, 20: 9
  };
  
  const maxSpellLevel = maxSpellLevelByCharLevel[characterLevel] || 1;
  return spellLevel <= maxSpellLevel;
};

// Расчет слотов заклинаний по уровню и классу
export const calculateSpellSlots = (characterLevel, classIndex) => {
  // Таблица слотов для заклинателей
  const spellcasterSlots = {
    1: [2, 0, 0, 0, 0, 0, 0, 0, 0],
    2: [3, 0, 0, 0, 0, 0, 0, 0, 0],
    3: [4, 2, 0, 0, 0, 0, 0, 0, 0],
    4: [4, 3, 0, 0, 0, 0, 0, 0, 0],
    5: [4, 3, 2, 0, 0, 0, 0, 0, 0],
    // ... продолжить для других уровней
  };
  
  const halfCasterSlots = {
    1: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    2: [2, 0, 0, 0, 0, 0, 0, 0, 0],
    // ... и т.д.
  };
  
  // Определяем тип заклинателя
  const fullCasters = ['wizard', 'sorcerer', 'cleric', 'druid', 'bard'];
  const halfCasters = ['paladin', 'ranger'];
  const warlock = ['warlock'];
  
  let slotsTable;
  
  if (fullCasters.includes(classIndex)) {
    slotsTable = spellcasterSlots;
  } else if (halfCasters.includes(classIndex)) {
    slotsTable = halfCasterSlots;
  } else if (warlock.includes(classIndex)) {
    // У варлока своя система
    return calculateWarlockSlots(characterLevel);
  } else {
    return [0, 0, 0, 0, 0, 0, 0, 0, 0];
  }
  
  return slotsTable[characterLevel] || [0, 0, 0, 0, 0, 0, 0, 0, 0];
};

// Отдельный расчет для варлока
const calculateWarlockSlots = (level) => {
  const slots = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  const slotLevel = Math.min(Math.floor(level / 2) + 1, 5);
  const slotCount = level >= 11 ? 3 : level >= 2 ? 2 : 1;
  
  slots[slotLevel - 1] = slotCount;
  return slots;
};