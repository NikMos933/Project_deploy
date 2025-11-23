import React, { useState, useEffect } from 'react';
import styles from './CharacterBuilder.module.css';

// Импортируем переведённые данные
import abilityScores from '../../data/5e-SRD-Ability-Scores.json';
import classes from '../../data/5e-SRD-Classes.json';
import alignments from '../../data/5e-SRD-Alignments.json';
import spells from '../../data/5e-SRD-Spells.json';
import levels from '../../data/5e-SRD-Levels.json';
import races from '../../data/5e-SRD-Races.json';
import backgrounds from '../../data/5e-SRD-Backgrounds.json';
import skills from '../../data/5e-SRD-Skills.json';

// Импортируем helper функции
import { 
  getModifier, 
  formatModifier, 
  validateCharacter, 
  getProficiencyBonus
} from './utils/helpers';

import { 
  defaultCharacter as defaultCharacterTemplate,
  classTemplates,
  hpByClass
} from './utils/characterDefaults';

// Стандартное значение персонажа
const defaultCharacter = {
  ...defaultCharacterTemplate,
  name: '',
  classIndex: '',
  race: '',
  background: '',
  abilityScores: {
    str: 10,
    dex: 10,
    con: 10,
    int: 10,
    wis: 10,
    cha: 10
  },
  alignment: '',
  level: 1,
  experience: 0,
  hitPoints: 0,
  armorClass: 10,
  selectedSkills: [],
  spells: [],
  cantrips: [],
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
  const [completedSteps, setCompletedSteps] = useState([]);

  // Получаем выбранные данные
  const selectedClass = classes.find(c => c.index === character.classIndex);
  const selectedAlignment = alignments.find(a => a.index === character.alignment);
  const selectedRace = races.find(r => r.name === character.race);
  const selectedBackground = backgrounds.find(b => b.name === character.background);

  const characterLevelData = levels.find(
    l => l.class?.index === selectedClass?.index && l.level === character.level
  );

  const profBonus = getProficiencyBonus(character.level) || 2;

  // Магические классы
  const magicClasses = ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'warlock', 'paladin', 'ranger'];
  const isMagicClass = selectedClass && magicClasses.includes(selectedClass.index);

  // Фильтруем заклинания
  const classSpells = spells.filter(
    spell =>
      spell.classes &&
      spell.classes.some(c => c.index === selectedClass?.index) &&
      spell.level <= character.level
  );
  const cantrips = classSpells.filter(s => s.level === 0);
  const leveledSpells = classSpells.filter(s => s.level > 0);

  // Извлекаем доступные навыки для класса
  const classSkills = selectedClass?.proficiency_choices?.[0]?.from?.options?.map(opt => opt.item) || [];
  const maxSkillChoices = selectedClass?.proficiency_choices?.[0]?.choose || 0;

  // Функция для получения описания навыка из JSON
  const getSkillDescription = (skillName) => {
    const skill = skills.find(s => s.name === skillName);
    if (skill && skill.desc && skill.desc[0]) {
      return skill.desc[0];
    }
    return 'Описание не доступно';
  };

  // Функция для получения способности навыка
  const getSkillAbility = (skillName) => {
    const skill = skills.find(s => s.name === skillName);
    return skill?.ability_score?.index || null;
  };

  // Функция для получения бонуса навыка
  const getSkillBonus = (skillName) => {
    const abilityKey = getSkillAbility(skillName);
    if (!abilityKey) return 0;
    
    const abilityMod = getModifier(character.abilityScores[abilityKey]);
    const isProficient = character.selectedSkills.includes(skillName);
    return abilityMod + (isProficient ? profBonus : 0);
  };

  // Функция для проверки доступности навыка для класса
  const isSkillAvailableForClass = (skillName) => {
    return classSkills.some(s => 
      s.name.toLowerCase().includes(skillName.toLowerCase()) || 
      skillName.toLowerCase().includes(s.name.toLowerCase()) ||
      s.name.split(':')[1]?.trim().toLowerCase() === skillName.toLowerCase()
    );
  };

  // Применить бонусы расы к характеристикам
  const getAbilityScoreWithRaceBonus = (abilityIndex) => {
    let baseScore = character.abilityScores[abilityIndex];
    if (selectedRace?.ability_bonuses) {
      const bonus = selectedRace.ability_bonuses.find(b => b.ability_score.index === abilityIndex);
      if (bonus) {
        baseScore += bonus.bonus;
      }
    }
    return baseScore;
  };

  // === ВАЛИДАЦИЯ ШАГОВ ===

  const validateStep1 = () => {
    const errors = [];
    if (!character.name || character.name.trim() === '') {
      errors.push('Введите имя персонажа');
    }
    if (!character.race) {
      errors.push('Выберите расу');
    }
    if (!character.background) {
      errors.push('Выберите происхождение');
    }
    if (!character.classIndex) {
      errors.push('Выберите класс');
    }
    if (!character.alignment) {
      errors.push('Выберите мировоззрение');
    }
    return errors;
  };

  const validateStep2 = () => {
    const errors = [];
    const { str, dex, con, int: intel, wis, cha } = character.abilityScores;
    [str, dex, con, intel, wis, cha].forEach((score) => {
      const num = parseInt(score);
      if (num < 3 || num > 20) {
        errors.push(`Характеристика должна быть от 3 до 20`);
      }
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
      case 1:
        errors = validateStep1();
        break;
      case 2:
        errors = validateStep2();
        break;
      case 3:
        errors = validateStep3();
        break;
      default:
        break;
    }
    if (errors.length > 0) {
      setValidationErrors(errors);
      return false;
    }
    setValidationErrors([]);
    return true;
  };

  // Переход на следующий шаг
  const goToNextStep = () => {
    if (isStepValid()) {
      setCompletedSteps([...completedSteps, step]);
      
      if (step === 3 && !isMagicClass) {
        setStep(5);
      } else {
        setStep(step + 1);
      }
    }
  };

  // Возврат на предыдущий шаг
  const goToPreviousStep = () => {
    setValidationErrors([]);
    
    if (step === 5 && !isMagicClass) {
      setStep(3);
    } else {
      setStep(Math.max(1, step - 1));
    }
  };

  // Обработчики
  const handleChange = (field, value) => {
    setCharacter({ ...character, [field]: value });
    setValidationErrors([]);
  };

  const handleAbilityChange = (ability, value) => {
    const numValue = parseInt(value) || 10;
    setCharacter({
      ...character,
      abilityScores: {
        ...character.abilityScores,
        [ability]: numValue
      }
    });
    setValidationErrors([]);
  };

  // TOGGLE логика: можно выбрать и отжать
  const handleSkillToggle = (skillName) => {
    if (character.selectedSkills.includes(skillName)) {
      // Если уже выбран, УДАЛЯЕМ (отжимаем)
      setCharacter({
        ...character,
        selectedSkills: character.selectedSkills.filter(s => s !== skillName)
      });
    } else if (character.selectedSkills.length < maxSkillChoices) {
      // Если не выбран и есть место, добавляем
      setCharacter({
        ...character,
        selectedSkills: [...character.selectedSkills, skillName]
      });
    }
  };

  const handleSpellToggle = (spellIndex, isCantrip) => {
    if (isCantrip) {
      if (character.cantrips.includes(spellIndex)) {
        setCharacter({
          ...character,
          cantrips: character.cantrips.filter(s => s !== spellIndex)
        });
      } else {
        setCharacter({
          ...character,
          cantrips: [...character.cantrips, spellIndex]
        });
      }
    } else {
      if (character.spells.includes(spellIndex)) {
        setCharacter({
          ...character,
          spells: character.spells.filter(s => s !== spellIndex)
        });
      } else {
        setCharacter({
          ...character,
          spells: [...character.spells, spellIndex]
        });
      }
    }
  };

  const handlePersonalityChange = (field, value) => {
    setCharacter({
      ...character,
      personality: {
        ...character.personality,
        [field]: value
      }
    });
  };

  // Применить шаблон класса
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
        spells: [],
        cantrips: [],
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
        spells: [],
        cantrips: []
      });
    }
  };

  // Сохранение персонажа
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
        alert('Ошибки при сохранении:\n' + validation.errors.join('\n'));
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

  // Скачивание JSON
  const handleDownloadJSON = () => {
    const dataStr = JSON.stringify(character, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${character.name || 'character'}.json`;
    link.click();
  };

  // ШАГ 1: Основная информация
  if (step === 1) {
    return (
      <div className={styles['container']}>
        <div className={styles['header']}>
          <h1>⚔️ Создание персонажа - Шаг 1</h1>
          <p>Введи основную информацию о своем персонаже</p>
        </div>

        <div className={styles['step-container']}>
          {validationErrors.length > 0 && (
            <div className={styles['error-box']}>
              <h3>⚠️ Ошибки:</h3>
              <ul>
                {validationErrors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles['form-group']}>
            <label>Имя персонажа</label>
            <input
              type="text"
              value={character.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Введите имя"
              className={styles['input']}
            />
          </div>

          <div className={styles['form-group']}>
            <label>Раса</label>
            <select
              value={character.race}
              onChange={(e) => handleChange('race', e.target.value)}
              className={styles['select']}
            >
              <option value="">-- Выбери расу --</option>
              {races.map((race, idx) => (
                <option key={idx} value={race.name}>
                  {race.name}
                </option>
              ))}
            </select>
            {selectedRace && (
              <div className={styles['info-box']}>
                <p><strong>⚡ Скорость:</strong> {selectedRace.speed} фт/раунд</p>
                <p><strong>📏 Размер:</strong> {selectedRace.size}</p>
                {selectedRace.ability_bonuses && selectedRace.ability_bonuses.length > 0 && (
                  <p><strong>💪 Модификаторы:</strong> {selectedRace.ability_bonuses.map(b => `${b.ability_score.name} ${formatModifier(b.bonus)}`).join(', ')}</p>
                )}
              </div>
            )}
          </div>

          <div className={styles['form-group']}>
            <label>Происхождение</label>
            <select
              value={character.background}
              onChange={(e) => handleChange('background', e.target.value)}
              className={styles['select']}
            >
              <option value="">-- Выбери происхождение --</option>
              {backgrounds.map((bg, idx) => (
                <option key={idx} value={bg.name}>
                  {bg.name}
                </option>
              ))}
            </select>
            {selectedBackground && (
              <div className={styles['info-box']}>
                <p><strong>🌟 Особенность:</strong> {selectedBackground.feature?.name || 'Нет информации'}</p>
              </div>
            )}
          </div>

          <div className={styles['form-group']}>
            <label>Класс</label>
            <select
              value={character.classIndex}
              onChange={(e) => applyClassTemplate(e.target.value)}
              className={styles['select']}
            >
              <option value="">-- Выбери класс --</option>
              {classes.map((cls, idx) => (
                <option key={idx} value={cls.index}>
                  {cls.name}
                </option>
              ))}
            </select>
            {selectedClass && (
              <div className={styles['info-box']}>
                <p><strong>❤️ Кость здоровья:</strong> d{selectedClass.hit_die}</p>
                <p><strong>HP:</strong> {hpByClass[selectedClass.name] || 10}</p>
              </div>
            )}
          </div>

          <div className={styles['form-group']}>
            <label>Мировоззрение</label>
            <select
              value={character.alignment}
              onChange={(e) => handleChange('alignment', e.target.value)}
              className={styles['select']}
            >
              <option value="">-- Выбери мировоззрение --</option>
              {alignments.map((alignment, idx) => (
                <option key={idx} value={alignment.index}>
                  {alignment.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles['form-group']}>
            <label>Уровень</label>
            <input
              type="number"
              min="1"
              max="20"
              value={character.level}
              onChange={(e) => handleChange('level', parseInt(e.target.value))}
              className={styles['input']}
            />
            <small>Бонус владения: {formatModifier(profBonus)}</small>
          </div>
        </div>

        <div className={styles['button-group']}>
          <button onClick={goToNextStep} className={styles['btn-primary']}>
            Далее → (Шаг 2)
          </button>
        </div>
      </div>
    );
  }

  // ШАГ 2: Характеристики
  if (step === 2) {
    return (
      <div className={styles['container']}>
        <div className={styles['header']}>
          <h1>💪 Характеристики - Шаг 2</h1>
          <p>Введи значения от 8 до 20</p>
        </div>

        <div className={styles['step-container']}>
          {validationErrors.length > 0 && (
            <div className={styles['error-box']}>
              <h3>⚠️ Ошибки:</h3>
              <ul>
                {validationErrors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles['abilities-grid']}>
            {abilityScores.map((ability) => {
              const baseScore = character.abilityScores[ability.index];
              const totalScore = getAbilityScoreWithRaceBonus(ability.index);
              const raceBonus = totalScore - baseScore;
              
              return (
                <div key={ability.index} className={styles['ability-card']}>
                  <label>{ability.name}</label>
                  <input
                    type="number"
                    min="8"
                    max="20"
                    value={baseScore}
                    onChange={(e) => handleAbilityChange(ability.index, e.target.value)}
                    className={styles['ability-input']}
                  />
                  {raceBonus > 0 && (
                    <div className={styles['race-bonus']}>
                      +{raceBonus} (раса) = {totalScore}
                    </div>
                  )}
                  <div className={styles['modifier']}>
                    {formatModifier(getModifier(totalScore))}
                  </div>
                  <small>{ability.desc[0]}</small>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles['button-group']}>
          <button onClick={goToPreviousStep} className={styles['btn-secondary']}>
            ← Назад (Шаг 1)
          </button>
          <button onClick={goToNextStep} className={styles['btn-primary']}>
            Далее → (Шаг 3)
          </button>
        </div>
      </div>
    );
  }

  // ШАГ 3: Навыки с checkbox и ВСЕГДА ВИДИМЫМ описанием
  if (step === 3) {
    return (
      <div className={styles['container']}>
        <div className={styles['header']}>
          <h1>🎯 Навыки и владения - Шаг 3</h1>
          <p>Выбери свои навыки</p>
        </div>

        <div className={styles['step-container']}>
          {validationErrors.length > 0 && (
            <div className={styles['error-box']}>
              <h3>⚠️ Ошибки:</h3>
              <ul>
                {validationErrors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {selectedClass && (
            <>
              <div className={styles['class-info']}>
                <h3>{selectedClass.name}</h3>
                <p><strong>Кость здоровья:</strong> d{selectedClass.hit_die}</p>
                {selectedClass.saving_throws && (
                  <p><strong>Спасброски:</strong> {selectedClass.saving_throws.map(s => s.name).join(', ')}</p>
                )}
                {selectedClass.proficiencies && (
                  <p><strong>Владения:</strong> {selectedClass.proficiencies.map(p => p.name).join(', ')}</p>
                )}
              </div>

              <div className={styles['skills-section']}>
                <div className={styles['skills-counter']}>
                  <h4>Выбор навыков</h4>
                  <div className={styles['counter-display']}>
                    <span className={styles['count']}>{character.selectedSkills.length}</span>
                    <span className={styles['divider']}>/</span>
                    <span className={styles['total']}>{maxSkillChoices}</span>
                  </div>
                  <div className={styles['progress-bar']}>
                    <div 
                      className={styles['progress-fill']} 
                      style={{
                        width: `${(character.selectedSkills.length / maxSkillChoices) * 100}%`
                      }}
                    ></div>
                  </div>
                </div>

                {/* СПИСОК НАВЫКОВ С CHECKBOX И ВСЕГДА ВИДИМЫМ ОПИСАНИЕМ */}
                <div className={styles['skills-list']}>
                  {skills.map((skill, idx) => {
                    const isAvailable = isSkillAvailableForClass(skill.name) || isSkillAvailableForClass(skill.ability_score?.name);
                    const isSelected = character.selectedSkills.includes(skill.name);
                    const canSelect = !isSelected && character.selectedSkills.length >= maxSkillChoices;
                    const bonus = getSkillBonus(skill.name);
                    const description = getSkillDescription(skill.name);

                    return (
                      <div key={skill.index} className={styles['skill-item']}>
                        <label 
                          className={`${styles['skill-row']} ${isAvailable ? styles['available'] : styles['unavailable']} ${isSelected ? styles['selected-skill'] : ''} ${canSelect ? styles['disabled-row'] : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              if (isAvailable) {
                                handleSkillToggle(skill.name);
                              }
                            }}
                            disabled={!isAvailable || canSelect}
                            className={styles['skill-checkbox']}
                          />
                          <span className={`${styles['skill-label']} ${isAvailable ? styles['black-text'] : styles['gray-text']}`}>
                            <span className={styles['skill-name']}>{skill.name}</span>
                            <span className={styles['skill-bonus']}>{formatModifier(bonus)}</span>
                          </span>
                        </label>
                        
                        {/* ОПИСАНИЕ ВСЕГДА ВИДНО */}
                        <div className={`${styles['skill-description-always']} ${isAvailable ? '' : styles['unavailable-desc']}`}>
                          {description}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className={styles['info-box']} style={{ marginTop: '20px' }}>
                  <p><strong>⚫ Чёрный текст</strong> — навыки доступные для твоего класса</p>
                  <p><strong>⚪ Серый текст</strong> — остальные навыки (недоступны для выбора)</p>
                  <p><strong>Бонус</strong> = модификатор характеристики + бонус владения (если выбрано)</p>
                  <p><strong>✅ Описание видно всегда!</strong></p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className={styles['button-group']}>
          <button onClick={goToPreviousStep} className={styles['btn-secondary']}>
            ← Назад (Шаг 2)
          </button>
          <button onClick={goToNextStep} className={styles['btn-primary']}>
            Далее → (Шаг 4)
          </button>
        </div>
      </div>
    );
  }

  // ШАГ 4: Заклинания
  if (step === 4) {
    return isMagicClass ? (
      <div className={styles['container']}>
        <div className={styles['header']}>
          <h1>✨ Заклинания - Шаг 4</h1>
          <p>Выбери свои заклинания</p>
        </div>

        <div className={styles['step-container']}>
          {cantrips.length > 0 && (
            <div className={styles['spells-section']}>
              <h3>Заговоры</h3>
              <p className={styles['spells-hint']}>Выбрано: {character.cantrips.length}</p>
              <div className={styles['spells-grid']}>
                {cantrips.map((spell, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSpellToggle(idx, true)}
                    className={`${styles['spell-card']} ${character.cantrips.includes(idx) ? styles['selected'] : ''}`}
                  >
                    <div className={styles['spell-name']}>{spell.name}</div>
                    <div className={styles['spell-school']}>{spell.school?.name || 'Неизвестно'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {leveledSpells.length > 0 && (
            <div className={styles['spells-section']}>
              <h3>Заклинания</h3>
              <p className={styles['spells-hint']}>Выбрано: {character.spells.length}</p>
              <div className={styles['spells-grid']}>
                {leveledSpells.map((spell, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSpellToggle(idx + cantrips.length, false)}
                    className={`${styles['spell-card']} ${character.spells.includes(idx + cantrips.length) ? styles['selected'] : ''}`}
                  >
                    <div className={styles['spell-name']}>{spell.name}</div>
                    <div className={styles['spell-level']}>Уровень {spell.level}</div>
                    <div className={styles['spell-school']}>{spell.school?.name || 'Неизвестно'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={styles['button-group']}>
          <button onClick={goToPreviousStep} className={styles['btn-secondary']}>
            ← Назад (Шаг 3)
          </button>
          <button onClick={goToNextStep} className={styles['btn-primary']}>
            Далее → (Завершение)
          </button>
        </div>
      </div>
    ) : (
      <div className={styles['container']}>
        <div className={styles['header']}>
          <h1>✨ Заклинания - Шаг 4</h1>
          <p>Ваш класс не использует заклинания</p>
        </div>

        <div className={styles['step-container']}>
          <div className={styles['info-box']}>
            <p>Выбранный класс не использует заклинания. Нажми "Далее" для завершения.</p>
          </div>
        </div>

        <div className={styles['button-group']}>
          <button onClick={goToPreviousStep} className={styles['btn-secondary']}>
            ← Назад (Шаг 3)
          </button>
          <button onClick={goToNextStep} className={styles['btn-primary']}>
            Далее → (Завершение)
          </button>
        </div>
      </div>
    );
  }

  // ШАГ 5: Личность и сохранение
  if (step === 5) {
    return (
      <div className={styles['container']}>
        <div className={styles['header']}>
          <h1>🎭 Личность и завершение - Шаг 5</h1>
          <p>Опиши личность персонажа (опционально)</p>
        </div>

        <div className={styles['step-container']}>
          <div className={styles['character-summary']}>
            <h3>Резюме персонажа:</h3>
            <p><strong>Имя:</strong> {character.name}</p>
            <p><strong>Раса:</strong> {character.race}</p>
            <p><strong>Происхождение:</strong> {character.background}</p>
            <p><strong>Класс:</strong> {selectedClass?.name}</p>
            <p><strong>Уровень:</strong> {character.level}</p>
            <p><strong>Мировоззрение:</strong> {selectedAlignment?.name}</p>
          </div>

          <div className={styles['form-group']}>
            <label>Черты характера</label>
            <textarea
              value={character.personality.traits}
              onChange={(e) => handlePersonalityChange('traits', e.target.value)}
              placeholder="Опиши черты характера"
              className={styles['textarea']}
            />
          </div>

          <div className={styles['form-group']}>
            <label>Идеалы</label>
            <textarea
              value={character.personality.ideals}
              onChange={(e) => handlePersonalityChange('ideals', e.target.value)}
              placeholder="Что идеально для твоего персонажа?"
              className={styles['textarea']}
            />
          </div>

          <div className={styles['form-group']}>
            <label>Связи</label>
            <textarea
              value={character.personality.bonds}
              onChange={(e) => handlePersonalityChange('bonds', e.target.value)}
              placeholder="С кем или чем связан персонаж?"
              className={styles['textarea']}
            />
          </div>

          <div className={styles['form-group']}>
            <label>Недостатки</label>
            <textarea
              value={character.personality.flaws}
              onChange={(e) => handlePersonalityChange('flaws', e.target.value)}
              placeholder="Какие недостатки?"
              className={styles['textarea']}
            />
          </div>

          <div className={styles['form-group']}>
            <label>Внешность</label>
            <textarea
              value={character.personality.appearance}
              onChange={(e) => handlePersonalityChange('appearance', e.target.value)}
              placeholder="Опиши внешность"
              className={styles['textarea']}
            />
          </div>

          <div className={styles['form-group']}>
            <label>Предыстория</label>
            <textarea
              value={character.personality.backstory}
              onChange={(e) => handlePersonalityChange('backstory', e.target.value)}
              placeholder="Расскажи о прошлом"
              className={styles['textarea']}
            />
          </div>
        </div>

        <div className={styles['button-group']}>
          <button onClick={goToPreviousStep} className={styles['btn-secondary']}>
            ← Назад (Шаг 4)
          </button>
          <button onClick={handleDownloadJSON} className={styles['btn-secondary']}>
            ⬇️ Скачать JSON
          </button>
          <button onClick={handleSave} className={styles['btn-primary']} disabled={loading}>
            {loading ? 'Сохраняю...' : '✅ Сохранить персонажа'}
          </button>
        </div>
      </div>
    );
  }
}

export default CharacterBuilder;