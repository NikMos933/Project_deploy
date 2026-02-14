import React, { useState } from 'react';
import { useCharacterCalculations } from '../hooks/useCharacterCalculations';
import styles from '../CharacterBuilder.module.css';

// Импорты данных
import abilityScores from '../../../data/5e-SRD-Ability-Scores.json';
import classes from '../../../data/5e-SRD-Classes.json';
import races from '../../../data/5e-SRD-Races.json';
import backgrounds from '../../../data/5e-SRD-Backgrounds.json';
import alignments from '../../../data/5e-SRD-Alignments.json';
import skills from '../../../data/5e-SRD-Skills.json';
import spells from '../../../data/5e-SRD-Spells.json';
import equipment from '../../../data/5e-SRD-Equipment.json';

function Step7Summary({ 
  character, 
  onBack,
  onSave,
  loading,
  isEditing,
  onNavigate 
}) {
  const { 
    selectedClass, 
    selectedRace, 
    profBonus,
    calculateSkillBonus,
    getRaceSpeed,
    isMagicClass 
  } = useCharacterCalculations(character);
  
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  
  // Названия характеристик
  const abilityNames = {
    str: 'Сила',
    dex: 'Ловкость',
    con: 'Телосложение',
    int: 'Интеллект',
    wis: 'Мудрость',
    cha: 'Харизма'
  };
  
  // Рассчет модификатора
  const getModifier = (score) => {
    return Math.floor((score - 10) / 2);
  };
  
  const formatModifier = (mod) => {
    return mod >= 0 ? `+${mod}` : `${mod}`;
  };
  
  // Бонусы расы к характеристикам
  const getRaceAbilityBonus = (abilityKey) => {
    if (!selectedRace?.ability_bonuses) return 0;
    
    const abilityMap = {
      'str': 'strength',
      'dex': 'dexterity',
      'con': 'constitution',
      'int': 'intelligence',
      'wis': 'wisdom',
      'cha': 'charisma'
    };
    
    const engAbility = abilityMap[abilityKey];
    const bonus = selectedRace.ability_bonuses.find(
      b => b.ability_score.index === engAbility
    );
    
    return bonus?.bonus || 0;
  };
  
  // Итоговое значение характеристики
  const getTotalAbilityScore = (abilityKey) => {
    const base = character.abilityScores[abilityKey] || 10;
    const raceBonus = getRaceAbilityBonus(abilityKey);
    return base + raceBonus;
  };
  
  // Сводка навыков
  const getSkillsSummary = () => {
    if (!character.selectedSkills?.length) return [];
    
    return character.selectedSkills.map(skillIndex => {
      const skill = skills.find(s => s.index === skillIndex);
      const bonusData = calculateSkillBonus(skillIndex);
      
      return {
        name: skill?.name || skillIndex,
        ability: skill?.ability_score?.name || '—',
        bonus: bonusData.total,
        modifier: bonusData.mod,
        proficiency: bonusData.prof,
        proficient: bonusData.isProficient
      };
    }).sort((a, b) => b.bonus - a.bonus);
  };
  
  // Сводка заклинаний
  const getSpellsSummary = () => {
    const summary = {
      cantrips: [],
      level1: []
    };
    
    if (character.selectedCantrips?.length) {
      summary.cantrips = character.selectedCantrips.map(spellIndex => {
        const spell = spells.find(s => s.index === spellIndex);
        return {
          name: spell?.name || spellIndex,
          school: spell?.school?.name || '—',
          castingTime: spell?.casting_time || '—',
          range: spell?.range || '—'
        };
      });
    }
    
    if (character.selectedSpells?.length) {
      summary.level1 = character.selectedSpells.map(spellIndex => {
        const spell = spells.find(s => s.index === spellIndex);
        return {
          name: spell?.name || spellIndex,
          school: spell?.school?.name || '—',
          castingTime: spell?.casting_time || '—',
          range: spell?.range || '—'
        };
      });
    }
    
    return summary;
  };
  
  // Сводка снаряжения
  const getEquipmentSummary = () => {
    const summary = [];
    
    // Обязательное снаряжение класса
    if (selectedClass?.starting_equipment) {
      selectedClass.starting_equipment.forEach(eq => {
        const item = equipment.find(e => e.index === eq.equipment?.index);
        if (item) {
          summary.push({
            name: item.name,
            quantity: eq.quantity || 1,
            type: 'Обязательное',
            weight: item.weight || '—'
          });
        }
      });
    }
    
    // Выбранное снаряжение (упрощенная версия)
    if (character.selectedEquipment?.length) {
      character.selectedEquipment.forEach(selection => {
        // Парсим выбор снаряжения
        // Формат: "optionIndex-choiceId" или "optionIndex-choiceId-itemIndex"
        const parts = selection.split('-');
        if (parts.length >= 2) {
          // Здесь можно добавить логику для отображения выбранного снаряжения
          // Пока просто добавляем запись
          summary.push({
            name: `Выбранное снаряжение ${parts[0]}-${parts[1]}`,
            quantity: 1,
            type: 'Выбранное',
            weight: '?'
          });
        }
      });
    }
    
    return summary;
  };
  
  // Расчет общих боевых характеристик
  const calculateCombatStats = () => {
    const conMod = getModifier(getTotalAbilityScore('con'));
    const dexMod = getModifier(getTotalAbilityScore('dex'));
    
    // Базовые HP (на 1 уровне)
    const baseHP = {
      'barbarian': 12,
      'fighter': 10,
      'paladin': 10,
      'ranger': 10,
      'cleric': 8,
      'druid': 8,
      'monk': 8,
      'rogue': 8,
      'bard': 8,
      'warlock': 8,
      'sorcerer': 6,
      'wizard': 6
    }[character.classIndex] || 8;
    
    const maxHP = baseHP + conMod;
    const armorClass = 10 + dexMod; // Базовая AC без доспехов
    const speed = getRaceSpeed();
    const initiative = dexMod;
    
    return {
      maxHP,
      armorClass,
      speed,
      initiative,
      hitDice: selectedClass?.hit_die ? `1d${selectedClass.hit_die}` : '1d8'
    };
  };
  
  // Обработчик сохранения
  const handleSaveClick = async () => {
    setSaveMessage('');
    setSaveError('');
    
    try {
      await onSave();
      setSaveMessage(isEditing ? 'Персонаж обновлен!' : 'Персонаж создан!');
    } catch (error) {
      setSaveError(error.message || 'Ошибка при сохранении');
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
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  // Создание PDF (заглушка - можно подключить библиотеку)
  const handleDownloadPDF = () => {
    alert('Функция генерации PDF будет добавлена позже');
    // Здесь можно подключить библиотеку типа jsPDF или html2pdf
  };
  
  // Получение данных
  const selectedAlignment = alignments.find(a => a.index === character.alignment);
  const selectedBackground = backgrounds.find(bg => bg.index === character.background);
  const skillsSummary = getSkillsSummary();
  const spellsSummary = getSpellsSummary();
  const equipmentSummary = getEquipmentSummary();
  const combatStats = calculateCombatStats();
  
  // Проверка заполненности
  const completionStats = {
    basicInfo: character.name && character.race && character.classIndex && character.alignment,
    abilities: Object.values(character.abilityScores).every(score => score >= 3 && score <= 20),
    skills: character.selectedSkills?.length > 0 || true, // Навыки могут быть необязательны
    spells: !isMagicClass || (character.selectedCantrips?.length > 0 || character.selectedSpells?.length > 0),
    equipment: equipmentSummary.length > 0,
    personality: Object.values(character.personality || {}).some(value => value && value.trim())
  };
  
  const completionPercentage = Math.round(
    (Object.values(completionStats).filter(Boolean).length / Object.keys(completionStats).length) * 100
  );

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Шаг 7: Обзор и сохранение персонажа</h2>
      
      {/* Статистика завершения */}
      <div className={styles.completionStats}>
        <div className={styles.completionHeader}>
          <h3>Готовность персонажа: {completionPercentage}%</h3>
          <div className={styles.completionBar}>
            <div 
              className={styles.completionFill}
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
        
        <div className={styles.completionDetails}>
          <div className={`${styles.completionItem} ${completionStats.basicInfo ? styles.completed : ''}`}>
            {completionStats.basicInfo ? '✓' : '○'} Основная информация
          </div>
          <div className={`${styles.completionItem} ${completionStats.abilities ? styles.completed : ''}`}>
            {completionStats.abilities ? '✓' : '○'} Характеристики
          </div>
          <div className={`${styles.completionItem} ${completionStats.skills ? styles.completed : ''}`}>
            {completionStats.skills ? '✓' : '○'} Навыки
          </div>
          <div className={`${styles.completionItem} ${completionStats.spells ? styles.completed : ''}`}>
            {completionStats.spells ? '✓' : '○'} Заклинания
          </div>
          <div className={`${styles.completionItem} ${completionStats.equipment ? styles.completed : ''}`}>
            {completionStats.equipment ? '✓' : '○'} Снаряжение
          </div>
          <div className={`${styles.completionItem} ${completionStats.personality ? styles.completed : ''}`}>
            {completionStats.personality ? '✓' : '○'} Личность
          </div>
        </div>
      </div>
      
      {/* Основная информация */}
      <div className={styles.summarySection}>
        <h3 className={styles.sectionTitle}>📋 Основная информация</h3>
        <div className={styles.basicInfoGrid}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Имя:</span>
            <span className={styles.infoValue}>{character.name || 'Не указано'}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Раса:</span>
            <span className={styles.infoValue}>{character.race || 'Не указана'}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Класс:</span>
            <span className={styles.infoValue}>{selectedClass?.name || 'Не указан'}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Уровень:</span>
            <span className={styles.infoValue}>{character.level}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Происхождение:</span>
            <span className={styles.infoValue}>{selectedBackground?.name || 'Не указано'}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Мировоззрение:</span>
            <span className={styles.infoValue}>{selectedAlignment?.name || 'Не указано'}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Опыт:</span>
            <span className={styles.infoValue}>{character.experience || 0} XP</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Бонус мастерства:</span>
            <span className={styles.infoValue}>+{profBonus}</span>
          </div>
        </div>
      </div>
      
      {/* Характеристики */}
      <div className={styles.summarySection}>
        <h3 className={styles.sectionTitle}>💪 Характеристики</h3>
        <div className={styles.abilitiesGrid}>
          {Object.entries(abilityNames).map(([key, name]) => {
            const baseScore = character.abilityScores[key] || 10;
            const raceBonus = getRaceAbilityBonus(key);
            const totalScore = getTotalAbilityScore(key);
            const modifier = getModifier(totalScore);
            const modifierStr = formatModifier(modifier);
            
            return (
              <div key={key} className={styles.abilitySummaryCard}>
                <div className={styles.abilityName}>{name}</div>
                <div className={styles.abilityValues}>
                  <div className={styles.abilityScore}>
                    <div className={styles.scoreValue}>{totalScore}</div>
                    <div className={styles.scoreLabel}>Итог</div>
                  </div>
                  <div className={styles.abilityDetails}>
                    <div className={styles.abilityDetail}>
                      <span className={styles.detailLabel}>База:</span>
                      <span className={styles.detailValue}>{baseScore}</span>
                    </div>
                    {raceBonus > 0 && (
                      <div className={styles.abilityDetail}>
                        <span className={styles.detailLabel}>Раса:</span>
                        <span className={styles.detailValueBonus}>+{raceBonus}</span>
                      </div>
                    )}
                    <div className={styles.abilityDetail}>
                      <span className={styles.detailLabel}>Мод:</span>
                      <span className={`${styles.detailValue} ${modifier >= 0 ? styles.positive : styles.negative}`}>
                        {modifierStr}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Боевые характеристики */}
      <div className={styles.summarySection}>
        <h3 className={styles.sectionTitle}>⚔️ Боевые характеристики</h3>
        <div className={styles.combatStatsGrid}>
          <div className={styles.combatStat}>
            <div className={styles.combatStatValue}>{combatStats.maxHP}</div>
            <div className={styles.combatStatLabel}>Макс. HP</div>
          </div>
          <div className={styles.combatStat}>
            <div className={styles.combatStatValue}>{combatStats.armorClass}</div>
            <div className={styles.combatStatLabel}>Класс Доспеха</div>
          </div>
          <div className={styles.combatStat}>
            <div className={styles.combatStatValue}>{formatModifier(combatStats.initiative)}</div>
            <div className={styles.combatStatLabel}>Инициатива</div>
          </div>
          <div className={styles.combatStat}>
            <div className={styles.combatStatValue}>{combatStats.speed} фт.</div>
            <div className={styles.combatStatLabel}>Скорость</div>
          </div>
          <div className={styles.combatStat}>
            <div className={styles.combatStatValue}>{combatStats.hitDice}</div>
            <div className={styles.combatStatLabel}>Кость Здоровья</div>
          </div>
        </div>
      </div>
      
      {/* Навыки */}
      {skillsSummary.length > 0 && (
        <div className={styles.summarySection}>
          <h3 className={styles.sectionTitle}>🎯 Навыки ({skillsSummary.length})</h3>
          <div className={styles.skillsGrid}>
            {skillsSummary.map((skill, index) => (
              <div key={index} className={styles.skillSummaryCard}>
                <div className={styles.skillHeader}>
                  <div className={styles.skillName}>{skill.name}</div>
                  <div className={styles.skillBonus}>
                    {skill.bonus >= 0 ? `+${skill.bonus}` : skill.bonus}
                  </div>
                </div>
                <div className={styles.skillDetails}>
                  <span className={styles.skillDetail}>{skill.ability}</span>
                  <span className={styles.skillDetail}>
                    {skill.modifier >= 0 ? `+${skill.modifier}` : skill.modifier} (хар.)
                  </span>
                  {skill.proficient && (
                    <span className={styles.skillDetailProficient}>
                      +{skill.proficiency} (маст.)
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Заклинания */}
      {isMagicClass && (spellsSummary.cantrips.length > 0 || spellsSummary.level1.length > 0) && (
        <div className={styles.summarySection}>
          <h3 className={styles.sectionTitle}>🪄 Заклинания</h3>
          {spellsSummary.cantrips.length > 0 && (
            <div className={styles.spellsSubsection}>
              <h4>Заговоры ({spellsSummary.cantrips.length})</h4>
              <div className={styles.spellsList}>
                {spellsSummary.cantrips.map((spell, index) => (
                  <div key={index} className={styles.spellItem}>
                    <span className={styles.spellName}>{spell.name}</span>
                    <span className={styles.spellDetails}>
                      {spell.school} • {spell.castingTime} • {spell.range}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {spellsSummary.level1.length > 0 && (
            <div className={styles.spellsSubsection}>
              <h4>Заклинания 1 уровня ({spellsSummary.level1.length})</h4>
              <div className={styles.spellsList}>
                {spellsSummary.level1.map((spell, index) => (
                  <div key={index} className={styles.spellItem}>
                    <span className={styles.spellName}>{spell.name}</span>
                    <span className={styles.spellDetails}>
                      {spell.school} • {spell.castingTime} • {spell.range}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Снаряжение */}
      {equipmentSummary.length > 0 && (
        <div className={styles.summarySection}>
          <h3 className={styles.sectionTitle}>🎒 Снаряжение ({equipmentSummary.length} предметов)</h3>
          <div className={styles.equipmentTable}>
            <div className={styles.tableHeader}>
              <div className={styles.tableCell}>Предмет</div>
              <div className={styles.tableCell}>Кол-во</div>
              <div className={styles.tableCell}>Тип</div>
              <div className={styles.tableCell}>Вес</div>
            </div>
            {equipmentSummary.map((item, index) => (
              <div key={index} className={styles.tableRow}>
                <div className={styles.tableCell}>{item.name}</div>
                <div className={styles.tableCell}>{item.quantity}</div>
                <div className={styles.tableCell}>
                  <span className={`${styles.typeBadge} ${
                    item.type === 'Обязательное' ? styles.typeRequired : styles.typeChosen
                  }`}>
                    {item.type}
                  </span>
                </div>
                <div className={styles.tableCell}>{item.weight}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Личность */}
      {Object.values(character.personality || {}).some(value => value && value.trim()) && (
        <div className={styles.summarySection}>
          <h3 className={styles.sectionTitle}>🎭 Личность</h3>
          <div className={styles.personalityGrid}>
            {character.personality?.traits && (
              <div className={styles.personalityItem}>
                <h4>Черты характера</h4>
                <p>{character.personality.traits}</p>
              </div>
            )}
            {character.personality?.ideals && (
              <div className={styles.personalityItem}>
                <h4>Идеалы</h4>
                <p>{character.personality.ideals}</p>
              </div>
            )}
            {character.personality?.bonds && (
              <div className={styles.personalityItem}>
                <h4>Привязанности</h4>
                <p>{character.personality.bonds}</p>
              </div>
            )}
            {character.personality?.flaws && (
              <div className={styles.personalityItem}>
                <h4>Слабости</h4>
                <p>{character.personality.flaws}</p>
              </div>
            )}
            {character.personality?.appearance && (
              <div className={styles.personalityItem}>
                <h4>Внешность</h4>
                <p>{character.personality.appearance}</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Сообщения */}
      {saveMessage && (
        <div className={styles.successMessage}>
          ✅ {saveMessage}
        </div>
      )}
      
      {saveError && (
        <div className={styles.errorMessage}>
          ❌ {saveError}
        </div>
      )}
      
      {/* Действия */}
      <div className={styles.actionsSection}>
        <h3 className={styles.sectionTitle}>💾 Сохранение персонажа</h3>
        
        <div className={styles.actionButtons}>
          <button
            onClick={onBack}
            className={styles.backButton}
            disabled={loading}
          >
            ← Назад к личности
          </button>
          
          <div className={styles.mainActions}>
            <button
              onClick={handleDownloadJSON}
              className={styles.downloadButton}
              disabled={loading}
            >
              📥 Скачать JSON
            </button>
            
            <button
              onClick={handleDownloadPDF}
              className={styles.pdfButton}
              disabled={loading}
            >
              📄 Скачать PDF
            </button>
            
            <button
              onClick={handleSaveClick}
              className={styles.saveButton}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={styles.spinner}></span>
                  Сохранение...
                </>
              ) : (
                `💾 ${isEditing ? 'Обновить' : 'Сохранить'} персонажа`
              )}
            </button>
          </div>
        </div>
        
        <div className={styles.finalNote}>
          <p>
            После сохранения вы сможете найти персонажа в списке своих персонажей 
            и использовать его в приключениях!
          </p>
          <button
            onClick={() => onNavigate('home')}
            className={styles.charactersButton}
          >
            📋 Перейти к списку персонажей
          </button>
        </div>
      </div>
    </div>
  );
}

export default Step7Summary;