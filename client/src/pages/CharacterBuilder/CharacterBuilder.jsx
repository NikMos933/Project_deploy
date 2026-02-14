import React, { useState } from 'react';
import styles from './CharacterBuilder.css';

// Импортируем данные
import abilityScores from '../../data/5e-SRD-Ability-Scores.json';
import classes from '../../data/5e-SRD-Classes.json';
import alignments from '../../data/5e-SRD-Alignments.json';
import spells from '../../data/5e-SRD-Spells.json';
import levels from '../../data/5e-SRD-Levels.json';
import races from '../../data/5e-SRD-Races.json';
import backgrounds from '../../data/5e-SRD-Backgrounds.json';
import skills from '../../data/5e-SRD-Skills.json';
import equipment from '../../data/5e-SRD-Equipment.json';
import equipmentCategories from '../../data/5e-SRD-Equipment-Categories.json';

// Импортируем helper функции
import { getModifier, formatModifier, validateCharacter, getProficiencyBonus } from './utils/helpers';
import { defaultCharacter as defaultCharacterTemplate, classTemplates, hpByClass } from './utils/characterDefaults';
import { downloadPDF } from './utils/pdfExportUtils';

const defaultCharacter = {
  ...defaultCharacterTemplate,
  name: '',
  classIndex: '',
  race: '',
  background: '',
  abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  alignment: '',
  level: 1,
  experience: 0,
  hitPoints: 0,
  armorClass: 10,
  selectedSkills: [],
  selectedSpells: [],
  selectedCantrips: [],
  selectedEquipment: [],
  personality: {
    traits: '',
    ideals: '',
    bonds: '',
    flaws: '',
    appearance: '',
    backstory: ''
  }
};

function CharacterBuilder({ onNavigate, initialCharacter }) {
  const [character, setCharacter] = useState(initialCharacter || defaultCharacter);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  // Получаем выбранные данные
  const selectedClass = classes.find(c => c.index === character.classIndex);
  const selectedAlignment = alignments.find(a => a.index === character.alignment);
  const selectedRace = races.find(r => r.name === character.race);
  const profBonus = getProficiencyBonus(character.level) || 2;

  const magicClasses = ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'warlock', 'paladin', 'ranger'];
  const isMagicClass = selectedClass && magicClasses.includes(selectedClass.index);

  const classSkills = selectedClass?.proficiency_choices?.[0]?.from?.options?.map(opt => opt.item) || [];
  const maxSkillChoices = selectedClass?.proficiency_choices?.[0]?.choose || 0;

  const levelData = levels.find(l => l.class?.index === selectedClass?.index && l.level === character.level);
  const spellcasting = levelData?.spellcasting;

  // === HELPER ФУНКЦИИ ДЛЯ ПОЛУЧЕНИЯ ОПИСАНИЙ ИЗ JSON ===

  const getAbilityDescription = (abilityIndex) => {
    const ability = abilityScores.find(a => a.index === abilityIndex);
    return ability?.desc?.[0] || '';
  };

  const getSkillInfo = (skillIndex) => {
    const skill = skills.find(s => s.index === skillIndex);
    return {
      desc: skill?.desc?.[0] || '',
      ability: skill?.ability_score?.name || ''
    };
  };

  const getSpellFullDescription = (spell) => {
    if (spell.desc && Array.isArray(spell.desc)) {
      return spell.desc.join(' ');
    }
    return 'Описание не доступно';
  };

  // === ФУНКЦИИ ВЫЧИСЛЕНИЯ ===

  const getAbilityScoreWithRaceBonus = (abilityIndex) => {
    let baseScore = character.abilityScores[abilityIndex];
    if (selectedRace?.ability_bonuses) {
      const bonus = selectedRace.ability_bonuses.find(b => b.ability_score.index === abilityIndex);
      if (bonus) baseScore += bonus.bonus;
    }
    return baseScore;
  };

  const getRaceSpeed = () => {
    if (selectedRace?.speed) {
      if (typeof selectedRace.speed === 'number') {
        return selectedRace.speed;
      }
      if (typeof selectedRace.speed === 'string') {
        const match = selectedRace.speed.match(/(\\d+)/);
        return match ? parseInt(match[1]) : 30;
      }
    }
    return 30;
  };

  const calculateSkillBonus = (skillIndex) => {
  // Найти навык в данных
  const skill = skills.find(s => s.index === skillIndex);
  if (!skill) return { mod: 0, prof: 0, total: 0 };

  // Получить характеристику для этого навыка из JSON
  const abilityIndex = skill.ability_score?.index || 'wis';
  
  // Получить значение характеристики персонажа
  const abilityScore = character.abilityScores?.[abilityIndex] || 10;
  
  // Вычислить модификатор: (значение - 10) / 2
  const modifier = Math.floor((abilityScore - 10) / 2);
  
  // Проверить, выбран ли этот навык для профессионального владения
  const isProficient = character.selectedSkills?.includes(skillIndex) || false;
  
  // Получить бонус владения
  const proficiency = isProficient ? profBonus : 0;
  
  // Итоговый бонус
  const total = modifier + proficiency;

  return { 
    mod: modifier, 
    prof: proficiency, 
    total, 
    abilityIndex,
    abilityName: abilityScores.find(a => a.index === abilityIndex)?.name || 'МИС'
  };
};

  const getEquipmentFromClass = () => {
    if (!selectedClass) return { required: [], options: [] };
    return {
      required: selectedClass.starting_equipment || [],
      options: selectedClass.starting_equipment_options || []
    };
  };

  // === ФУНКЦИИ ВАЛИДАЦИИ ===

  const validateStep1 = () => {
    const errors = [];
    if (!character.name || character.name.trim() === '') errors.push('Введите имя персонажа');
    if (!character.race) errors.push('Выберите расу');
    if (!character.background) errors.push('Выберите происхождение');
    if (!character.classIndex) errors.push('Выберите класс');
    if (!character.alignment) errors.push('Выберите мировоззрение');
    return errors;
  };

  const validateStep2 = () => {
    const errors = [];
    Object.values(character.abilityScores).forEach((score) => {
      const num = parseInt(score);
      if (num < 3 || num > 20) errors.push(`Характеристика должна быть от 3 до 20`);
    });
    return errors;
  };

  const validateStep3 = () => {
    const errors = [];
    if (classSkills.length > 0 && character.selectedSkills.length !== maxSkillChoices) {
      errors.push(`Выберите ровно ${maxSkillChoices} навыков. Выбрано: ${character.selectedSkills.length}`);
    }
    return errors;
  };

  const isStepValid = () => {
    let errors = [];
    switch (step) {
      case 1: errors = validateStep1(); break;
      case 2: errors = validateStep2(); break;
      case 3: errors = validateStep3(); break;
      default: break;
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      return false;
    }
    setValidationErrors([]);
    return true;
  };

  // === ОБРАБОТЧИКИ ===

  const goToNextStep = () => {
    if (isStepValid()) setStep(step + 1);
  };

  const goToPreviousStep = () => {
    setValidationErrors([]);
    setStep(Math.max(1, step - 1));
  };

  const handleChange = (field, value) => {
    setCharacter({ ...character, [field]: value });
    setValidationErrors([]);
  };

  const handleAbilityChange = (ability, value) => {
    const numValue = parseInt(value) || 10;
    setCharacter({
      ...character,
      abilityScores: { ...character.abilityScores, [ability]: numValue }
    });
    setValidationErrors([]);
  };

  const handleSkillToggle = (skillIndex) => {
  const selected = character.selectedSkills || [];
  if (selected.includes(skillIndex)) {
    setCharacter({
      ...character,
      selectedSkills: selected.filter(idx => idx !== skillIndex)
    });
  } else if (selected.length < maxSkillChoices) {
    setCharacter({
      ...character,
      selectedSkills: [...selected, skillIndex]
    });
  }
};

  const handlePersonalityChange = (field, value) => {
    setCharacter({
      ...character,
      personality: { ...character.personality, [field]: value }
    });
  };

  const applyClassTemplate = (classIndexValue) => {
    const cls = classes.find(c => c.index === classIndexValue);
    if (!cls) return;

    const template = classTemplates[cls.name];
    const hpValue = hpByClass[cls.name] || 10;

    if (template) {
      setCharacter({
        ...character,
        classIndex: classIndexValue,
        hitPoints: hpValue,
        maxHp: hpValue,
        selectedSkills: [],
        selectedSpells: [],
        selectedCantrips: [],
        selectedEquipment: [],
        speed: getRaceSpeed(),
        abilityScores: {
          str: template.str || 10,
          dex: template.dex || 10,
          con: template.con || 10,
          int: template.int || 10,
          wis: template.wis || 10,
          cha: template.cha || 10
        }
      });
    } else {
      setCharacter({
        ...character,
        classIndex: classIndexValue,
        selectedSkills: [],
        selectedSpells: [],
        selectedCantrips: [],
        selectedEquipment: [],
        speed: getRaceSpeed()
      });
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      const validation = validateCharacter({
        name: character.name,
        class: selectedClass?.name || '',
        race: character.race || '',
        strength: character.abilityScores.str,
        dexterity: character.abilityScores.dex,
        constitution: character.abilityScores.con,
        intelligence: character.abilityScores.int,
        wisdom: character.abilityScores.wis,
        charisma: character.abilityScores.cha,
        maxHp: character.hitPoints || 10
      });

      if (!validation.isValid) {
        setValidationErrors(validation.errors);
        alert('Ошибки при сохранении:\\n' + validation.errors.join('\\n'));
        setLoading(false);
        return;
      }

      if (initialCharacter?.id) {
        await fetch(`/api/characters/${initialCharacter.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(character)
        });
      } else {
        await fetch('/api/characters', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(character)
        });
      }

      alert('Персонаж сохранён');
      onNavigate('characters');
    } catch (error) {
      alert('Ошибка при сохранении: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadJSON = () => {
    const dataStr = JSON.stringify(character, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${character.name || 'character'}.json`;
    link.click();
  };

  // === РЕНДЕР ШАГОВ ===

  const abilityNames = {
    str: 'Сила', dex: 'Ловкость', con: 'Телосложение',
    int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма'
  };

  // Шаг 1: Основная информация
  if (step === 1) {
    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Введи основную информацию о своем персонаже</h2>

        <div className={styles.formGroup}>
          <label className={styles.label}>Имя персонажа</label>
          <input
            type="text"
            className={styles.input}
            value={character.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Введи имя персонажа"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Раса</label>
          <select
            className={styles.select}
            value={character.race}
            onChange={(e) => handleChange('race', e.target.value)}
          >
            <option value="">Выбери расу</option>
            {races.map((race) => (
              <option key={race.index} value={race.name}>{race.name}</option>
            ))}
          </select>

          {selectedRace && (
            <div className={styles.infoBox}>
              <p><strong>⚡ Скорость:</strong> {getRaceSpeed()} фт/раунд</p>
              {selectedRace.ability_bonuses && selectedRace.ability_bonuses.length > 0 && (
                <>
                  <p><strong>📏 Размер:</strong> {selectedRace.size}</p>
                  <p><strong>✨ Расовые бонусы к характеристикам:</strong></p>
                  <div className={styles.bonusList}>
                    {selectedRace.ability_bonuses.map((bonus, idx) => (
                      <div key={idx} className={styles.bonusItem}>
                        <span>{bonus.ability_score.name}</span>
                        <span className={styles.bonusValue}>+{bonus.bonus}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Происхождение</label>
          <select
            className={styles.select}
            value={character.background}
            onChange={(e) => handleChange('background', e.target.value)}
          >
            <option value="">Выбери происхождение</option>
            {backgrounds.map((bg) => (
              <option key={bg.index} value={bg.index}>{bg.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Класс</label>
          <select
            className={styles.select}
            value={character.classIndex}
            onChange={(e) => applyClassTemplate(e.target.value)}
          >
            <option value="">Выбери класс</option>
            {classes.map((cls) => (
              <option key={cls.index} value={cls.index}>{cls.name}</option>
            ))}
          </select>

          {selectedClass && (
            <div className={styles.infoBox}>
              <p><strong>❤️ Кость здоровья:</strong> d{selectedClass.hit_die}</p>
              <p><strong>HP:</strong> {hpByClass[selectedClass.name] || 10}</p>
            </div>
          )}
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Мировоззрение</label>
          <select
            className={styles.select}
            value={character.alignment}
            onChange={(e) => handleChange('alignment', e.target.value)}
          >
            <option value="">Выбери мировоззрение</option>
            {alignments.map((align) => (
              <option key={align.index} value={align.index}>{align.name}</option>
            ))}
          </select>
        </div>

        {validationErrors.length > 0 && (
          <div className={styles.errorBox}>
            {validationErrors.map((err, i) => (<p key={i}>⚠️ {err}</p>))}
          </div>
        )}

        <div className={styles.navigation}>
          <button onClick={() => onNavigate('characters')} className={styles.btnSecondary}>
            ← К списку персонажей
          </button>
          <button onClick={goToNextStep} className={styles.btnPrimary}>
            Далее →
          </button>
        </div>
      </div>
    );
  }

  // Шаг 2: Характеристики (С ОПИСАНИЯМИ ИЗ JSON)
  if (step === 2) {
    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Распредели характеристики</h2>
        <p className={styles.stepDescription}>Введи значения от 8 до 20. Каждая характеристика влияет на разные аспекты игры.</p>

        <div className={styles.abilityGrid}>
          {Object.entries(abilityNames).map(([ability, name]) => {
            const score = character.abilityScores[ability];
            const modifier = getModifier(score);
            const bonus = formatModifier(modifier);
            const description = getAbilityDescription(ability);

            return (
              <div key={ability} className={styles.abilityCard}>
                <label className={styles.abilityLabel}>{name}</label>
                <input
                  type="number"
                  className={styles.abilityInput}
                  value={score}
                  min="3"
                  max="20"
                  onChange={(e) => handleAbilityChange(ability, e.target.value)}
                />
                <div className={styles.abilityDescription}>{description}</div>
                <div className={styles.abilityModifier}>{bonus}</div>
              </div>
            );
          })}
        </div>

        {validationErrors.length > 0 && (
          <div className={styles.errorBox}>
            {validationErrors.map((err, i) => (<p key={i}>⚠️ {err}</p>))}
          </div>
        )}

        <div className={styles.navigation}>
          <button onClick={goToPreviousStep} className={styles.btnSecondary}>← Назад</button>
          <button onClick={goToNextStep} className={styles.btnPrimary}>Далее →</button>
        </div>
      </div>
    );
  }

  // Шаг 3: Навыки (С ОПИСАНИЯМИ ИЗ JSON)
  if (step === 3) {
    // Все навыки из JSON
    const allSkills = skills;

    // Извлекаем доступные навыки для класса
    const getSkillIndexFromClassChoice = (skillChoiceIndex) => {
      // Преобразуем "skill-history" → "history"
      return skillChoiceIndex.replace('skill-', '');
    };

    const classSkillIndexes = new Set(
      (selectedClass?.proficiency_choices?.[0]?.from?.options || [])
        .filter(option => option.item?.index?.startsWith('skill-'))
        .map(option => getSkillIndexFromClassChoice(option.item.index))
    );

    // Выбранные навыки (хранятся по индексам)
    const selectedSkillIndexes = character.selectedSkills || [];

    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Выбери свои навыки</h2>

        {selectedClass && (
          <div className={styles.infoBox}>
            <p><strong>Кость здоровья:</strong> d{selectedClass.hit_die}</p>
            <p><strong>Можешь выбрать:</strong> {maxSkillChoices} навыков</p>
            <p><strong>Выбрано:</strong> {selectedSkillIndexes.length} / {maxSkillChoices}</p>
            <p><strong>Бонус мастерства:</strong> +{profBonus}</p>
            <p><strong>Доступные навыки:</strong> {classSkillIndexes.size}</p>
          </div>
        )}

        <div className={styles.abilityGrid}>
          {allSkills.map((skill) => {
            // Проверяем доступность по INDEX
            const isAvailable = classSkillIndexes.has(skill.index);

            // Проверяем выбран ли по INDEX
            const isSelected = selectedSkillIndexes.includes(skill.index);

            // === ИСПОЛЬЗУЕМ СУЩЕСТВУЮЩУЮ ФУНКЦИЮ ===
            // calculateSkillBonus берёт АНГЛИЙСКОЕ имя навыка!
            const baseBonus = calculateSkillBonus(skill.index);
            const totalBonus = isSelected ? baseBonus + profBonus : baseBonus;

            // Получаем информацию о навыке из JSON
            const skillInfo = getSkillInfo(skill.index);

            return (
              <div
                key={skill.index}
                className={`${styles.abilityCard} ${isSelected ? styles.skillSelected : ''} ${!isAvailable ? styles.skillDisabled : ''}`}
                onClick={() => {
                  // Клик работает только для доступных навыков
                  if (isAvailable) {
                    handleSkillToggle(skill.index);
                  }
                }}
                style={{
                  cursor: isAvailable ? 'pointer' : 'not-allowed',
                  opacity: isAvailable ? 1 : 0.5
                }}
              >
                {/* Название навыка */}
                <div className={styles.abilityLabel}>
                  {skill.name}
                  {!isAvailable && <span style={{fontSize: '12px', marginLeft: '8px', color: '#626c71'}}>(недоступно)</span>}
                </div>

                {/* Бонус */}
                <div className={styles.abilityModifier}>
                  {formatModifier(totalBonus)}
                  {isSelected && <span style={{fontSize: '14px', marginLeft: '4px', color: '#20748c'}}>+{profBonus}</span>}
                </div>

                {/* Описание с привязкой к стату */}
                <div className={styles.abilityDescription}>
                  <span className={styles.skillAbility}>[{skillInfo.ability}]</span> {skillInfo.desc}
                </div>

                {/* Галочка для выбранных */}
                {isSelected && (
                  <div className={styles.checkmark} style={{color: '#20748c', fontSize: '24px'}}>
                    ✓
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {validationErrors.length > 0 && (
          <div className={styles.errorBox}>
            {validationErrors.map((err, i) => (<p key={i}>⚠️ {err}</p>))}
          </div>
        )}

        <div className={styles.navigation}>
          <button onClick={goToPreviousStep} className={styles.btnSecondary}>← Назад</button>
          <button onClick={goToNextStep} className={styles.btnPrimary}>Далее →</button>
        </div>
      </div>
    );
  }

  // Шаг 4: Заклинания (С ОПИСАНИЯМИ ИЗ JSON)
  if (step === 4) {
    if (!isMagicClass) {
      return (
        <div className={styles.stepContainer}>
          <h2 className={styles.stepTitle}>Ваш класс не использует заклинания</h2>
          <p className={styles.stepDescription}>
            Выбранный класс не использует заклинания. Нажми "Далее" для завершения.
          </p>

          <div className={styles.navigation}>
            <button onClick={goToPreviousStep} className={styles.btnSecondary}>← Назад</button>
            <button onClick={goToNextStep} className={styles.btnPrimary}>Далее →</button>
          </div>
        </div>
      );
    }

    const classSpells = spells.filter(s => s.classes?.some(c => c.index === character.classIndex));
    const cantrips = classSpells.filter(s => s.level === 0);
    const levelSpells = classSpells.filter(s => s.level > 0 && s.level <= character.level);
    const spellSlots = spellcasting?.spell_slots_level_1 || 0;

    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Выбери свои заклинания</h2>
        <p className={styles.stepDescription}>
          Слотов заклинаний 1 уровня: <strong>{spellSlots}</strong>
        </p>

        <div className={styles.spellSection}>
          <h3>Заговоры (Cantrips) - {character.selectedCantrips.length} выбрано</h3>
          <p className={styles.spellSectionDesc}>Заговоры можно использовать неограниченно</p>
          <div className={styles.spellGrid}>
            {cantrips.map(spell => {
              const isSelected = character.selectedCantrips.includes(spell.index);
              const desc = getSpellFullDescription(spell);
              return (
                <div
                  key={spell.index}
                  className={`${styles.spellCard} ${isSelected ? styles.spellSelected : ''}`}
                  onClick={() => {
                    if (isSelected) {
                      setCharacter({
                        ...character,
                        selectedCantrips: character.selectedCantrips.filter(s => s !== spell.index)
                      });
                    } else {
                      setCharacter({
                        ...character,
                        selectedCantrips: [...character.selectedCantrips, spell.index]
                      });
                    }
                  }}
                >
                  <div className={styles.spellCardHeader}>
                    <div className={styles.spellName}>{spell.name}</div>
                    <div className={styles.spellLevel}>Lvl {spell.level}</div>
                  </div>
                  <div className={styles.spellDescription}>{desc.substring(0, 150)}...</div>
                  {isSelected && <div className={styles.checkmark}>✓</div>}
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.spellSection}>
          <h3>Заклинания 1 уровня - {character.selectedSpells.length} / {spellSlots} выбрано</h3>
          <p className={styles.spellSectionDesc}>Заклинания требуют слоты для использования</p>
          <div className={styles.spellGrid}>
            {levelSpells.map(spell => {
              const isSelected = character.selectedSpells.includes(spell.index);
              const desc = getSpellFullDescription(spell);
              return (
                <div
                  key={spell.index}
                  className={`${styles.spellCard} ${isSelected ? styles.spellSelected : ''}`}
                  onClick={() => {
                    if (isSelected) {
                      setCharacter({
                        ...character,
                        selectedSpells: character.selectedSpells.filter(s => s !== spell.index)
                      });
                    } else if (character.selectedSpells.length < spellSlots) {
                      setCharacter({
                        ...character,
                        selectedSpells: [...character.selectedSpells, spell.index]
                      });
                    }
                  }}
                >
                  <div className={styles.spellCardHeader}>
                    <div className={styles.spellName}>{spell.name}</div>
                    <div className={styles.spellLevel}>Lvl {spell.level}</div>
                  </div>
                  <div className={styles.spellDescription}>{desc.substring(0, 150)}...</div>
                  {isSelected && <div className={styles.checkmark}>✓</div>}
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.navigation}>
          <button onClick={goToPreviousStep} className={styles.btnSecondary}>← Назад</button>
          <button onClick={goToNextStep} className={styles.btnPrimary}>Далее →</button>
        </div>
      </div>
    );
  }

  // === ШАГ 5: СТАРТОВОЕ СНАРЯЖЕНИЕ ===
  if (step === 5) {
    const equipmentData = getEquipmentFromClass();
    const requiredEquipment = equipmentData.required;
    const equipmentOptions = equipmentData.options;

    const getEquipmentFromCategory = (categoryIndex) => {
      const category = equipmentCategories.find(cat => cat.index === categoryIndex);
      if (!category || !category.equipment) return [];
      return category.equipment.map(item => {
        const fullItem = equipment.find(eq => eq.index === item.index);
        return fullItem || item;
      });
    };

    const parseEquipmentOption = (option) => {
      if (!option) return null;

      if (option.option_type === 'counted_reference' && option.count && option.of) {
        const item = equipment.find(eq => eq.index === option.of.index);
        return {
          type: 'item',
          item: item || option.of,
          quantity: option.count,
          name: `${option.count > 1 ? option.count + 'x ' : ''}${item?.name || option.of.name}`
        };
      }

      if (option.option_type === 'equipment_category' && option.equipment_category) {
        const categoryItems = getEquipmentFromCategory(option.equipment_category.index);
        return {
          type: 'category',
          category: option.equipment_category,
          items: categoryItems,
          name: `Любой ${option.equipment_category.name.toLowerCase()}`
        };
      }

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
          name: items.map(i => `${i.quantity > 1 ? i.quantity + 'x ' : ''}${i.item.name}`).join(' + ')
        };
      }

      return null;
    };

    const handleEquipmentSelect = (optionIndex, choiceId, categoryItemIndex = null) => {
      const key = categoryItemIndex !== null 
        ? `${optionIndex}-${choiceId}-${categoryItemIndex}` 
        : `${optionIndex}-${choiceId}`;
      
      const currentSelection = character.selectedEquipment || [];
      const existingIndex = currentSelection.findIndex(s => s.startsWith(`${optionIndex}-`));
      
      let newSelection;
      if (existingIndex >= 0) {
        newSelection = [...currentSelection];
        newSelection[existingIndex] = key;
      } else {
        newSelection = [...currentSelection, key];
      }

      setCharacter({
        ...character,
        selectedEquipment: newSelection
      });
    };

    const isEquipmentSelected = (optionIndex, choiceId) => {
      return character.selectedEquipment?.some(s => 
        s.startsWith(`${optionIndex}-${choiceId}`)
      );
    };

    const getSelectedCategoryItem = (optionIndex, choiceId) => {
      const selection = character.selectedEquipment?.find(s => 
        s.startsWith(`${optionIndex}-${choiceId}-`)
      );
      if (!selection) return null;
      const parts = selection.split('-');
      return parts[2] || null;
    };

    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Выбери своё снаряжение</h2>

        {requiredEquipment.length > 0 && (
          <div className={styles.equipmentSection}>
            <h3 className={styles.sectionSubtitle}>📦 Базовое снаряжение</h3>
            <div className={styles.equipmentList}>
              {requiredEquipment.map((eq, idx) => {
                const item = equipment.find(e => e.index === eq.equipment.index);
                return (
                  <div key={idx} className={styles.equipmentRequiredItem}>
                    <span className={styles.equipmentName}>
                      {item?.name || eq.equipment.name}
                    </span>
                    {eq.quantity > 1 && (
                      <span className={styles.equipmentQuantity}>x{eq.quantity}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {equipmentOptions.length > 0 && (
          <div className={styles.equipmentSection}>
            <h3 className={styles.sectionSubtitle}>⚔️ Выбери оснащение</h3>
            
            {equipmentOptions.map((option, optionIdx) => {
              if (!option.from || !option.from.options) return null;

              const choices = option.from.options;
              const chooseCount = option.choose || 1;

              return (
                <div key={optionIdx} className={styles.equipmentChoiceBlock}>
                  <div className={styles.choiceHeader}>
                    <strong>Вариант {optionIdx + 1}:</strong> Выбери {chooseCount}
                  </div>

                  <div className={styles.choiceOptionsGrid}>
                    {choices.map((choice, choiceIdx) => {
                      const parsed = parseEquipmentOption(choice);
                      if (!parsed) return null;

                      const choiceId = String.fromCharCode(97 + choiceIdx);
                      const isSelected = isEquipmentSelected(optionIdx, choiceId);
                      const selectedCategoryItem = getSelectedCategoryItem(optionIdx, choiceId);

                      return (
                        <div
                          key={choiceIdx}
                          className={`${styles.choiceCard} ${isSelected ? styles.choiceCardSelected : ''}`}
                        >
                          <div className={styles.choiceLabel}>
                            ({choiceId.toUpperCase()})
                          </div>

                          {parsed.type === 'item' && (
                            <div
                              className={styles.choiceContent}
                              onClick={() => handleEquipmentSelect(optionIdx, choiceId)}
                            >
                              <div className={styles.choiceItemName}>{parsed.name}</div>
                              {isSelected && <span className={styles.checkmark}>✓</span>}
                            </div>
                          )}

                          {parsed.type === 'bundle' && (
                            <div
                              className={styles.choiceContent}
                              onClick={() => handleEquipmentSelect(optionIdx, choiceId)}
                            >
                              <div className={styles.choiceItemName}>{parsed.name}</div>
                              {isSelected && <span className={styles.checkmark}>✓</span>}
                            </div>
                          )}

                          {parsed.type === 'category' && (
                            <div className={styles.choiceContent}>
                              <div className={styles.choiceCategoryName}>{parsed.name}</div>
                              
                              <select
                                className={styles.categorySelect}
                                value={selectedCategoryItem || ''}
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleEquipmentSelect(optionIdx, choiceId, e.target.value);
                                  }
                                }}
                              >
                                <option value="">-- Выбери предмет --</option>
                                {parsed.items.map((item, itemIdx) => (
                                  <option key={itemIdx} value={item.index}>
                                    {item.name}
                                  </option>
                                ))}
                              </select>

                              {isSelected && selectedCategoryItem && (
                                <div className={styles.selectedCategoryItem}>
                                  ✓ Выбрано: {
                                    parsed.items.find(i => i.index === selectedCategoryItem)?.name
                                  }
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {equipmentOptions.length === 0 && requiredEquipment.length === 0 && (
          <div className={styles.noEquipment}>
            <p>⚠️ Нет доступного снаряжения для выбранного класса.</p>
          </div>
        )}

        {validationErrors.length > 0 && (
          <div className={styles.errorBox}>
            {validationErrors.map((err, i) => (
              <p key={i}>⚠️ {err}</p>
            ))}
          </div>
        )}

        <div className={styles.navigation}>
          <button onClick={goToPreviousStep} className={styles.btnSecondary}>
            ← Назад
          </button>
          <button onClick={goToNextStep} className={styles.btnPrimary}>
            Далее →
          </button>
        </div>
      </div>
    );
  }

  // Шаг 6: Личность
  if (step === 6) {
    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Опиши личность персонажа (опционально)</h2>

        <div className={styles.formGroup}>
          <label className={styles.label}>Черты характера</label>
          <textarea
            className={styles.textarea}
            value={character.personality.traits}
            onChange={(e) => handlePersonalityChange('traits', e.target.value)}
            placeholder="Опиши черты характера"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Идеалы</label>
          <textarea
            className={styles.textarea}
            value={character.personality.ideals}
            onChange={(e) => handlePersonalityChange('ideals', e.target.value)}
            placeholder="Что важно для персонажа?"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Привязанности</label>
          <textarea
            className={styles.textarea}
            value={character.personality.bonds}
            onChange={(e) => handlePersonalityChange('bonds', e.target.value)}
            placeholder="К чему или кому привязан персонаж?"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Слабости</label>
          <textarea
            className={styles.textarea}
            value={character.personality.flaws}
            onChange={(e) => handlePersonalityChange('flaws', e.target.value)}
            placeholder="Какие у персонажа слабости?"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Внешность</label>
          <textarea
            className={styles.textarea}
            value={character.personality.appearance}
            onChange={(e) => handlePersonalityChange('appearance', e.target.value)}
            placeholder="Опиши внешность"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Предыстория</label>
          <textarea
            className={styles.textarea}
            value={character.personality.backstory}
            onChange={(e) => handlePersonalityChange('backstory', e.target.value)}
            placeholder="История персонажа"
            rows={6}
          />
        </div>

        <div className={styles.navigation}>
          <button onClick={goToPreviousStep} className={styles.btnSecondary}>← Назад</button>
          <button onClick={goToNextStep} className={styles.btnPrimary}>Далее →</button>
        </div>
      </div>
    );
  }

  // Шаг 7: Финальный обзор
  if (step === 7) {
    const skillsStats = {};
    character.selectedSkills.forEach(skillName => {
      const bonus = calculateSkillBonus(skillName);
      skillsStats[skillName] = {
        bonus: formatModifier(bonus + profBonus),
        proficient: true
      };
    });

    return (
      <div className={styles.stepContainer}>
        <h2 className={styles.stepTitle}>Вся информация о твоем герое</h2>

        <div className={styles.summarySection}>
          <h3>Базовая информация</h3>
          <p><strong>Имя:</strong> {character.name}</p>
          <p><strong>Раса:</strong> {character.race}</p>
          <p><strong>Класс:</strong> {selectedClass?.name}</p>
          <p><strong>Уровень:</strong> {character.level}</p>
          <p><strong>Происхождение:</strong> {character.background}</p>
          <p><strong>Мировоззрение:</strong> {selectedAlignment?.name}</p>
          <p><strong>Опыт:</strong> {character.experience}</p>
        </div>

        <div className={styles.summarySection}>
          <h3>Характеристики</h3>
          <div className={styles.abilityGrid}>
            {Object.entries(abilityNames).map(([ability, name]) => {
              const score = character.abilityScores[ability];
              const modStr = formatModifier(getModifier(score));
              return (
                <div key={ability} className={styles.abilityCard}>
                  <div className={styles.abilityLabel}>{name}</div>
                  <div className={styles.abilityScore}>{score}</div>
                  <div className={styles.abilityModifier}>{modStr}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.summarySection}>
          <h3>Боевые характеристики</h3>
          <div className={styles.combatStats}>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>AC</div>
              <div className={styles.statValue}>{character.armorClass || 10}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>HP</div>
              <div className={styles.statValue}>{character.hitPoints || 10}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Скорость</div>
              <div className={styles.statValue}>{character.speed || 30} фт</div>
            </div>
          </div>
        </div>

        <div className={styles.summarySection}>
          <h3>Навыки</h3>
          <div className={styles.skillList}>
            {Object.entries(skillsStats).map(([skillName, data]) => (
              <div key={skillName} className={styles.skillItem}>
                <span>{skillName}</span>
                <span className={styles.skillBonus}>{data.bonus}</span>
              </div>
            ))}
          </div>
        </div>

        {(character.selectedCantrips.length > 0 || character.selectedSpells.length > 0) && (
          <div className={styles.summarySection}>
            <h3>Заклинания</h3>
            {character.selectedCantrips.length > 0 && (
              <p>📕 Заговоры: {character.selectedCantrips.length}</p>
            )}
            {character.selectedSpells.length > 0 && (
              <p>📗 Заклинания: {character.selectedSpells.length}</p>
            )}
          </div>
        )}

        {character.personality.traits && (
          <div className={styles.summarySection}>
            <h3>Личность</h3>
            <p><strong>Черты</strong></p>
            <p>{character.personality.traits}</p>
            <p><strong>Идеалы</strong></p>
            <p>{character.personality.ideals}</p>
          </div>
        )}

        <div className={styles.actionButtons}>
          <button onClick={handleSave} className={styles.btnPrimary} disabled={loading}>
            {loading ? 'Сохранение...' : '💾 Сохранить персонажа'}
          </button>
          <button onClick={handleDownloadJSON} className={styles.btnSecondary}>
            📥 Скачать JSON
          </button>
          <button onClick={() => downloadPDF(character)} className={styles.btnSecondary}>
            📄 Скачать PDF
          </button>
        </div>

        <div className={styles.navigation}>
          <button onClick={goToPreviousStep} className={styles.btnSecondary}>← Назад</button>
        </div>
      </div>
    );
  }

  return null;
}

export default CharacterBuilder;
