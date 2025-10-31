import React from 'react';
import { skillsList } from '../utils/characterDefaults';

function Skills({ character, onSkillChange }) {
  const proficientCount = Object.values(character.skills).filter(s => s.proficient).length;

  return (
    <section className="section skills">
      <h2>🎯 Навыки ({proficientCount} владения)</h2>
      
      <div className="skills-grid-3">
        {skillsList.map(skill => {
          const skillData = character.skills[skill.key];

          return (
            <div key={skill.key} className="skill-checkbox-item">
              <label className="skill-label-with-checkbox">
                <input
                  type="checkbox"
                  checked={skillData.proficient}
                  onChange={() => onSkillChange(skill.key, 'proficient')}
                  className="skill-checkbox"
                />
                <span className="skill-name">{skill.label}</span>
              </label>
              <input
                type="number"
                value={skillData.value}
                onChange={(e) => onSkillChange(skill.key, 'value', e.target.value)}
                className="skill-modifier-input"
                placeholder="0"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Skills;