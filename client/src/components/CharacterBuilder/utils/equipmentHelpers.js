// components/CharacterBuilder/utils/equipmentHelpers.js
import equipment from '../../../data/5e-SRD-Equipment.json';
import equipmentCategories from '../../../data/5e-SRD-Equipment-Categories.json';

// Получение предмета по индексу
export const getEquipmentItem = (itemIndex) => {
  return equipment.find(eq => eq.index === itemIndex);
};

// Получение имени предмета
export const getEquipmentName = (itemIndex) => {
  const item = getEquipmentItem(itemIndex);
  return item?.name || itemIndex;
};

// Получение описания предмета
export const getEquipmentDescription = (itemIndex) => {
  const item = getEquipmentItem(itemIndex);
  return item?.desc?.[0] || 'Описание отсутствует';
};

// Получение стоимости предмета
export const getEquipmentCost = (itemIndex) => {
  const item = getEquipmentItem(itemIndex);
  if (!item?.cost) return '—';
  
  return `${item.cost.quantity} ${item.cost.unit}`;
};

// Получение веса предмета
export const getEquipmentWeight = (itemIndex) => {
  const item = getEquipmentItem(itemIndex);
  return item?.weight || '—';
};

// Получение категории предмета
export const getEquipmentCategory = (itemIndex) => {
  const item = getEquipmentItem(itemIndex);
  return item?.equipment_category?.name || '—';
};

// Получение предметов из категории
export const getEquipmentFromCategory = (categoryIndex) => {
  const category = equipmentCategories.find(cat => cat.index === categoryIndex);
  if (!category || !category.equipment) return [];
  
  return category.equipment.map(item => {
    const fullItem = equipment.find(eq => eq.index === item.index);
    return fullItem || item;
  }).filter(Boolean);
};

// Разбор варианта снаряжения
export const parseEquipmentOption = (option) => {
  if (!option) return null;

  // Вариант: конкретный предмет
  if (option.option_type === 'counted_reference' && option.count && option.of) {
    const item = equipment.find(eq => eq.index === option.of.index);
    return {
      type: 'item',
      item: item || option.of,
      quantity: option.count,
      name: `${option.count > 1 ? option.count + 'x ' : ''}${item?.name || option.of.name}`,
      description: item?.desc?.[0] || ''
    };
  }

  // Вариант: категория предметов
  if (option.option_type === 'equipment_category' && option.equipment_category) {
    const categoryItems = getEquipmentFromCategory(option.equipment_category.index);
    return {
      type: 'category',
      category: option.equipment_category,
      items: categoryItems,
      name: `Любой ${option.equipment_category.name.toLowerCase()}`,
      description: `Выберите один предмет из категории: ${option.equipment_category.name}`
    };
  }

  // Вариант: набор предметов
  if (option.option_type === 'multiple' && option.items) {
    const items = option.items.map(item => {
      if (item.option_type === 'counted_reference') {
        const eq = equipment.find(e => e.index === item.of.index);
        return {
          item: eq || item.of,
          quantity: item.count || 1
        };
      }
      return null;
    }).filter(Boolean);

    return {
      type: 'bundle',
      items: items,
      name: items.map(i => `${i.quantity > 1 ? i.quantity + 'x ' : ''}${i.item.name}`).join(' + '),
      description: 'Набор предметов'
    };
  }

  return null;
};

// Расчет общего веса снаряжения
export const calculateEquipmentWeight = (character, selectedClass) => {
  let totalWeight = 0;
  
  // Обязательное снаряжение класса
  if (selectedClass?.starting_equipment) {
    selectedClass.starting_equipment.forEach(eq => {
      const item = equipment.find(e => e.index === eq.equipment?.index);
      if (item?.weight) {
        totalWeight += item.weight * (eq.quantity || 1);
      }
    });
  }
  
  // Выбранное снаряжение (упрощенный расчет)
  // В реальном приложении нужно парсить character.selectedEquipment
  
  return totalWeight;
};

// Получение снаряжения класса
export const getClassEquipment = (selectedClass) => {
  if (!selectedClass) return { required: [], options: [] };
  
  return {
    required: selectedClass.starting_equipment || [],
    options: selectedClass.starting_equipment_options || []
  };
};

// Проверка выбора снаряжения
export const validateEquipmentSelection = (character, selectedClass) => {
  const errors = [];
  const equipmentData = getClassEquipment(selectedClass);
  const equipmentOptions = equipmentData.options;
  const selectedEquipment = character.selectedEquipment || [];
  
  equipmentOptions.forEach((option, index) => {
    const chooseCount = option.choose || 1;
    
    // Подсчет выбранных вариантов для этого пункта
    const selectedInOption = selectedEquipment.filter(item => {
      return item.startsWith(`${index}-`);
    }).length;
    
    if (selectedInOption !== chooseCount) {
      errors.push(`В варианте ${index + 1} нужно выбрать ровно ${chooseCount}`);
    }
  });
  
  return errors;
};

// Создание сводки снаряжения
export const createEquipmentSummary = (character, selectedClass) => {
  const summary = [];
  const equipmentData = getClassEquipment(selectedClass);
  
  // Обязательное снаряжение
  equipmentData.required.forEach(eq => {
    const item = equipment.find(e => e.index === eq.equipment?.index);
    if (item) {
      summary.push({
        name: item.name,
        quantity: eq.quantity || 1,
        type: 'required',
        weight: item.weight || '—',
        cost: item.cost ? `${item.cost.quantity} ${item.cost.unit}` : '—'
      });
    }
  });
  
  // Здесь можно добавить логику для выбранного снаряжения
  // на основе character.selectedEquipment
  
  return summary;
};