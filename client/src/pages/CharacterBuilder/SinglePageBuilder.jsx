import React, { useState, useEffect } from 'react';
import './SinglePageBuilder.css';

import abilityScores from '../../data/5e-SRD-Ability-Scores.json';
import classes from '../../data/5e-SRD-Classes.json';
import alignments from '../../data/5e-SRD-Alignments.json';
import spells from '../../data/5e-SRD-Spells.json';
import races from '../../data/5e-SRD-Races.json';
import backgrounds from '../../data/5e-SRD-Backgrounds.json';
import skills from '../../data/5e-SRD-Skills.json';
import equipment from '../../data/5e-SRD-Equipment.json';

const defaultCharacter = {
  name: '',
  race: '',
  classIndex: '',
  background: '',
  alignment: '',
  level: 1,
  experience: 0,
  abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  maxHp: 10,
  armorClass: 10,
  speed: 30,
  selectedSkills: [],
  selectedCantrips: [],
  selectedSpells: [],
  selectedEquipment: [],
  personality: { traits: '', ideals: '', bonds: '', flaws: '', appearance: '', backstory: '' },
  attacks: []
};

function SinglePageBuilder({ onNavigate, editCharacter }) {
  const [character, setCharacter] = useState(() => {
    if (editCharacter) {
      const cls = classes.find(c => c.name === editCharacter.class) || classes.find(c => c.index === editCharacter.classIndex);
      const rc = races.find(r => r.name === editCharacter.race);
      return {
        ...editCharacter,
        classIndex: cls?.index || editCharacter.classIndex || '',
        race: rc?.name || editCharacter.race || ''
      };
    }
    return defaultCharacter;
  });
  
  useEffect(() => {
    if (editCharacter) {
      const cls = classes.find(c => c.name === editCharacter.class) || classes.find(c => c.index === editCharacter.classIndex);
      const rc = races.find(r => r.name === editCharacter.race);
      setCharacter({
        ...editCharacter,
        classIndex: cls?.index || editCharacter.classIndex || '',
        race: rc?.name || editCharacter.race || ''
      });
    }
  }, [editCharacter]);

  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    abilities: true,
    skills: true,
    spells: true,
    equipment: true,
    personality: true
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);

  const selectedClass = classes.find(c => c.index === character.classIndex);
  const selectedRace = races.find(r => r.name === character.race);
  const magicClasses = ['wizard', 'sorcerer', 'cleric', 'druid', 'bard', 'warlock', 'paladin', 'ranger'];
  const isMagicClass = selectedClass && magicClasses.includes(selectedClass.index);
  
  const profBonus = Math.ceil(2 + (character.level - 1) / 4);
  const maxSkillChoices = selectedClass?.proficiency_choices?.[0]?.choose || 0;

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleChange = (field, value) => {
    setCharacter(prev => ({ ...prev, [field]: value }));
    setErrors([]);

    if (field === 'classIndex' && value) {
      const cls = classes.find(c => c.index === value);
      if (cls) {
        setCharacter(prev => ({
          ...prev,
          classIndex: value,
          selectedSkills: [],
          selectedCantrips: [],
          selectedSpells: [],
          maxHp: hpByClass[cls.name] || 10
        }));
      }
    }

    if (field === 'race' && value) {
      const rc = races.find(r => r.name === value);
      if (rc) {
        const baseSpeed = typeof rc.speed === 'number' ? rc.speed : parseInt(rc.speed) || 30;
        let newAbilities = { ...character.abilityScores };
        if (rc.ability_bonuses) {
          rc.ability_bonuses.forEach(bonus => {
            const abbrev = bonus.ability_score.index;
            newAbilities[abbrev] = (newAbilities[abbrev] || 10) + bonus.bonus;
          });
        }
        setCharacter(prev => ({
          ...prev,
          race: value,
          abilityScores: newAbilities,
          speed: baseSpeed
        }));
      }
    }
  };

  const getRaceSpeed = () => {
    if (!selectedRace) return 30;
    if (typeof selectedRace.speed === 'number') return selectedRace.speed;
    const match = String(selectedRace.speed).match(/(\d+)/);
    return match ? parseInt(match[1]) : 30;
  };

  const getAbilityWithRaceBonus = (ability) => {
    let baseScore = character.abilityScores[ability] || 10;
    if (selectedRace?.ability_bonuses) {
      const bonus = selectedRace.ability_bonuses.find(b => b.ability_score.index === ability);
      if (bonus) baseScore = baseScore - bonus.bonus;
    }
    return baseScore;
  };

  const handleAbilityChange = (ability, value) => {
    const numValue = Math.min(20, Math.max(3, parseInt(value) || 10));
    let newScore = numValue;
    if (selectedRace?.ability_bonuses) {
      const bonus = selectedRace.ability_bonuses.find(b => b.ability_score.index === ability);
      if (bonus) newScore = numValue + bonus.bonus;
    }
    setCharacter(prev => ({
      ...prev,
      abilityScores: { ...prev.abilityScores, [ability]: newScore }
    }));
  };

  const handleSkillToggle = (skillIndex) => {
    const selected = character.selectedSkills || [];
    if (selected.includes(skillIndex)) {
      setCharacter(prev => ({
        ...prev,
        selectedSkills: selected.filter(idx => idx !== skillIndex)
      }));
    } else if (selected.length < maxSkillChoices) {
      setCharacter(prev => ({
        ...prev,
        selectedSkills: [...selected, skillIndex]
      }));
    }
  };

  const handleSpellToggle = (spellIndex, isCantrip) => {
    if (isCantrip) {
      const cantrips = character.selectedCantrips || [];
      setCharacter(prev => ({
        ...prev,
        selectedCantrips: cantrips.includes(spellIndex)
          ? cantrips.filter(s => s !== spellIndex)
          : [...cantrips, spellIndex]
      }));
    } else {
      const spells = character.selectedSpells || [];
      setCharacter(prev => ({
        ...prev,
        selectedSpells: spells.includes(spellIndex)
          ? spells.filter(s => s !== spellIndex)
          : [...spells, spellIndex]
      }));
    }
  };

  const handlePersonalityChange = (field, value) => {
    setCharacter(prev => ({
      ...prev,
      personality: { ...prev.personality, [field]: value }
    }));
  };

  const getModifier = (score) => Math.floor((score - 10) / 2);
  
  const formatModifier = (mod) => {
    if (mod >= 0) return `+${mod}`;
    return `${mod}`;
  };

  const getClassSpells = () => {
    if (!isMagicClass) return { cantrips: [], spells: [] };
    const allSpells = spells;
    const filtered = allSpells.filter(s => s.classes?.some(c => c.index === character.classIndex));
    return {
      cantrips: filtered.filter(s => s.level === 0),
      spells: filtered.filter(s => s.level > 0 && s.level <= character.level)
    };
  };

  const validate = () => {
    const errs = [];
    if (!character.name?.trim()) errs.push('Введите имя персонажа');
    if (!character.race) errs.push('Выберите расу');
    if (!character.classIndex) errs.push('Выберите класс');
    if (!character.background) errs.push('Выберите происхождение');
    if (!character.alignment) errs.push('Выберите мировоззрение');
    if (maxSkillChoices > 0 && character.selectedSkills.length !== maxSkillChoices) {
      errs.push(`Выберите ${maxSkillChoices} навыков`);
    }
    return errs;
  };

  const handleSave = () => {
    const errs = validate();
    if (errs.length > 0) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    
    const payload = {
      ...character,
      id: editCharacter?.id || Date.now(),
      level: parseInt(character.level) || 1,
      experience: parseInt(character.experience) || 0,
      maxHp: selectedClass ? parseInt(hpByClass[selectedClass.name] || 10) : 10,
      armorClass: 10 + getModifier(character.abilityScores.dex || 10),
      speed: getRaceSpeed(),
      class: selectedClass?.name || character.classIndex,
      createdAt: editCharacter?.createdAt || new Date().toISOString()
    };

    const savedChars = localStorage.getItem('characters');
    let chars = savedChars ? JSON.parse(savedChars) : [];
    
    if (editCharacter?.id) {
      chars = chars.map(c => c.id === editCharacter.id ? payload : c);
    } else {
      chars = [...chars, payload];
    }
    
    localStorage.setItem('characters', JSON.stringify(chars));
    
    setSaving(false);
    alert('Персонаж сохранён!');
    onNavigate('home');
  };

  const classSkillIndexes = new Set(
    (selectedClass?.proficiency_choices?.[0]?.from?.options || [])
      .filter(opt => opt.item?.index?.startsWith('skill-'))
      .map(opt => opt.item.index.replace('skill-', ''))
  );

  const abilityNames = {
    str: 'Сила', dex: 'Ловкость', con: 'Телосложение',
    int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма'
  };

  const { cantrips, spells: classSpells } = getClassSpells();

  return (
    <div className="single-page-builder">
      <div className="builder-header">
        <h1>{editCharacter ? 'Редактировать' : 'Создать'} персонажа</h1>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => onNavigate('home')}>Отмена</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Сохранение...' : '💾 Сохранить'}
          </button>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="error-box">
          {errors.map((err, i) => <p key={i}>⚠️ {err}</p>)}
        </div>
      )}

      {/* СЕКЦИЯ 1: БАЗОВАЯ ИНФОРМАЦИЯ */}
      <div className={`section ${expandedSections.basic ? 'expanded' : ''}`}>
        <div className="section-header" onClick={() => toggleSection('basic')}>
          <h2>📋 Основная информация</h2>
          <span className="collapse-icon">{expandedSections.basic ? '▲' : '▼'}</span>
        </div>
        {expandedSections.basic && (
          <div className="section-content">
            <div className="form-row">
              <div className="form-group">
                <label>Имя персонажа *</label>
                <input
                  type="text"
                  value={character.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Введите имя"
                />
              </div>
              <div className="form-group">
                <label>Уровень</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={character.level}
                  onChange={(e) => handleChange('level', parseInt(e.target.value))}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Раса *</label>
                <select value={character.race} onChange={(e) => handleChange('race', e.target.value)}>
                  <option value="">Выберите расу</option>
                  {races.map(r => <option key={r.index} value={r.name}>{r.name}</option>)}
                </select>
                {selectedRace && (
                  <div className="selected-info">
                    <small>Размер: {selectedRace.size}</small>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Класс *</label>
                <select value={character.classIndex} onChange={(e) => handleChange('classIndex', e.target.value)}>
                  <option value="">Выберите класс</option>
                  {classes.map(c => <option key={c.index} value={c.index}>{c.name}</option>)}
                </select>
                {selectedClass && (
                  <div className="selected-info">
                    <small>ХП: d{selectedClass.hit_die}</small>
                  </div>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Происхождение *</label>
                <select value={character.background} onChange={(e) => handleChange('background', e.target.value)}>
                  <option value="">Выберите происхождение</option>
                  {backgrounds.map(b => <option key={b.index} value={b.index}>{b.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Мировоззрение *</label>
                <select value={character.alignment} onChange={(e) => handleChange('alignment', e.target.value)}>
                  <option value="">Выберите мировоззрение</option>
                  {alignments.map(a => <option key={a.index} value={a.index}>{a.name}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* СЕКЦИЯ 2: ХАРАКТЕРИСТИКИ */}
      <div className={`section ${expandedSections.abilities ? 'expanded' : ''}`}>
        <div className="section-header" onClick={() => toggleSection('abilities')}>
          <h2>💪 Характеристики</h2>
          <span className="collapse-icon">{expandedSections.abilities ? '▲' : '▼'}</span>
        </div>
        {expandedSections.abilities && (
          <div className="section-content">
            <p className="section-desc">
              {selectedRace?.ability_bonuses?.length > 0 && (
                <>Бонусы к характеристикам от расы: {' '}
                  {selectedRace.ability_bonuses.map(b => `${b.ability_score.name} +${b.bonus}`).join(', ')}
                </>
              )}
            </p>
            <div className="abilities-grid">
              {Object.entries(abilityNames).map(([ability, name]) => {
                const raceBonus = selectedRace?.ability_bonuses?.find(b => b.ability_score.index === ability)?.bonus || 0;
                const score = character.abilityScores[ability] || 10;
                const mod = getModifier(score);
                return (
                  <div key={ability} className="ability-card">
                    <label>{name}</label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={score}
                      onChange={(e) => handleAbilityChange(ability, e.target.value)}
                    />
                    <span className="modifier">{formatModifier(mod)}</span>
                    {raceBonus > 0 && <span className="race-bonus">+{raceBonus} раса</span>}
                  </div>
                );
              })}
            </div>
            <div className="stats-summary">
              <div className="stat">
                <span>Класс доспехов:</span>
                <strong>{10 + getModifier(character.abilityScores.dex || 10)}</strong>
              </div>
              <div className="stat">
                <span>Бонус мастерства:</span>
                <strong>+{profBonus}</strong>
              </div>
              <div className="stat">
                <span>Инициатива:</span>
                <strong>{formatModifier(getModifier(character.abilityScores.dex || 10))}</strong>
              </div>
              <div className="stat">
                <span>Скорость:</span>
                <strong>{getRaceSpeed()} фт</strong>
              </div>
              <div className="stat">
                <span>ХП:</span>
                <strong>{character.maxHp || 10}</strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* СЕКЦИЯ 3: НАВЫКИ */}
      <div className={`section ${expandedSections.skills ? 'expanded' : ''}`}>
        <div className="section-header" onClick={() => toggleSection('skills')}>
          <h2>🎯 Навыки</h2>
          <span className="collapse-icon">{expandedSections.skills ? '▲' : '▼'}</span>
        </div>
        {expandedSections.skills && (
          <div className="section-content">
            <p className="section-desc">
              Выберите {maxSkillChoices} навыков (выбрано: {character.selectedSkills.length})
              {' '}- проф. бонус +{profBonus}
            </p>
            <div className="skills-grid">
              {skills.map(skill => {
                const isAvailable = classSkillIndexes.has(skill.index);
                const isSelected = character.selectedSkills.includes(skill.index);
                const abilityIndex = skill.ability_score?.index || 'wis';
                const abilityScore = character.abilityScores[abilityIndex] || 10;
                const abilityMod = getModifier(abilityScore);
                const skillBonus = isSelected ? abilityMod + profBonus : abilityMod;
                return (
                  <div
                    key={skill.index}
                    className={`skill-item ${isSelected ? 'selected' : ''} ${!isAvailable ? 'disabled' : ''}`}
                    onClick={() => isAvailable && handleSkillToggle(skill.index)}
                  >
                    <span className="skill-name">{skill.name}</span>
                    <span className="skill-ability">[{abilityIndex.toUpperCase().slice(0,3)}]</span>
                    <span className="skill-bonus">{formatModifier(skillBonus)}</span>
                    {isSelected && <span className="check">✓</span>}
                  </div>
                );
              })}
            </div>
          </div>
)}
      </div>

      {/* СЕКЦИЯ 4: ЗАКЛИНАНИЯ */}
      {isMagicClass && (
        <div className={`section ${expandedSections.spells ? 'expanded' : ''}`}>
          <div className="section-header" onClick={() => toggleSection('spells')}>
            <h2>✨ Заклинания</h2>
            <span className="collapse-icon">{expandedSections.spells ? '▲' : '▼'}</span>
          </div>
          {expandedSections.spells && (
            <div className="section-content">
              <div className="spells-subsection">
                <h3>Заговоры ({character.selectedCantrips.length})</h3>
                <div className="spells-grid">
                  {cantrips.map(spell => {
                    const isSelected = character.selectedCantrips.includes(spell.index);
                    return (
                      <div
                        key={spell.index}
                        className={`spell-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleSpellToggle(spell.index, true)}
                      >
                        <span>{spell.name}</span>
                        {isSelected && <span className="check">✓</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="spells-subsection">
                <h3>Заклинания ({character.selectedSpells.length})</h3>
                <div className="spells-grid">
                  {classSpells.map(spell => {
                    const isSelected = character.selectedSpells.includes(spell.index);
                    return (
                      <div
                        key={spell.index}
                        className={`spell-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleSpellToggle(spell.index, false)}
                      >
                        <span>{spell.name}</span>
                        <small>Lv{spell.level}</small>
                        {isSelected && <span className="check">✓</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* СЕКЦИЯ 5: СНАРЯЖЕНИЕ */}
      <div className={`section ${expandedSections.equipment ? 'expanded' : ''}`}>
        <div className="section-header" onClick={() => toggleSection('equipment')}>
          <h2>⚔️ Снаряжение</h2>
          <span className="collapse-icon">{expandedSections.equipment ? '▲' : '▼'}</span>
        </div>
        {expandedSections.equipment && (
          <div className="section-content">
            {selectedClass?.starting_equipment?.length > 0 ? (
              <div className="equipment-list">
                <h4>Базовое снаряжение:</h4>
                {selectedClass.starting_equipment.map((eq, idx) => {
                  const item = equipment.find(e => e.index === eq.equipment.index);
                  return (
                    <div key={idx} className="equip-item">
                      {item?.name || eq.equipment.name}
                      {eq.quantity > 1 && <span> x{eq.quantity}</span>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p>Нет стартового снаряжения</p>
            )}
          </div>
        )}
      </div>

      {/* СЕКЦИЯ 6: ЛИЧНОСТЬ */}
      <div className={`section ${expandedSections.personality ? 'expanded' : ''}`}>
        <div className="section-header" onClick={() => toggleSection('personality')}>
          <h2>👤 Личность</h2>
          <span className="collapse-icon">{expandedSections.personality ? '▲' : '▼'}</span>
        </div>
        {expandedSections.personality && (
          <div className="section-content">
            <div className="form-row">
              <div className="form-group">
                <label>Черты характера</label>
                <textarea
                  value={character.personality.traits}
                  onChange={(e) => handlePersonalityChange('traits', e.target.value)}
                  placeholder="Опиши черты характера..."
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Идеалы</label>
                <textarea
                  value={character.personality.ideals}
                  onChange={(e) => handlePersonalityChange('ideals', e.target.value)}
                  placeholder="Что движет персонажем..."
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Привязанности</label>
                <textarea
                  value={character.personality.bonds}
                  onChange={(e) => handlePersonalityChange('bonds', e.target.value)}
                  placeholder="К чему привязан персонаж..."
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Слабости</label>
                <textarea
                  value={character.personality.flaws}
                  onChange={(e) => handlePersonalityChange('flaws', e.target.value)}
                  placeholder="Слабости персонажа..."
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Предыстория</label>
                <textarea
                  value={character.personality.backstory}
                  onChange={(e) => handlePersonalityChange('backstory', e.target.value)}
                  placeholder="История персонажа..."
                  rows={4}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const hpByClass = {
  fighter: 10, wizard: 6, rogue: 8, cleric: 8, bard: 8, paladin: 10,
  ranger: 10, monk: 8, barbarian: 12, druid: 8, sorcerer: 6, warlock: 10
};

export default SinglePageBuilder;