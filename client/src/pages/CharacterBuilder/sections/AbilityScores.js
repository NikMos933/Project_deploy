import React from 'react';
import { getModifier, formatModifier } from '../utils/helpers';

function AbilityScores({ character, onChange }) {
  const abilities = [
    { key: 'strength', label: 'СИЛ', fullLabel: 'Сила' },
    { key: 'dexterity', label: 'ЛОВ', fullLabel: 'Ловкость' },
    { key: 'constitution', label: 'ВЫН', fullLabel: 'Выносливость' },
    { key: 'intelligence', label: 'ИНТ', fullLabel: 'Интеллект' },
    { key: 'wisdom', label: 'МУД', fullLabel: 'Мудрость' },
    { key: 'charisma', label: 'ХАР', fullLabel: 'Харизма' }
  ];

  return (
    <section className="section ability-scores">
      <h2>💪 Характеристики</h2>
      
      <div className="abilities-grid-6">
        {abilities.map(ability => {
          const score = character[ability.key];
          const modifier = getModifier(score);

          return (
            <div key={ability.key} className="ability-card-compact">
              <div className="ability-label-short">{ability.label}</div>
              <input
                type="number"
                name={ability.key}
                value={score}
                onChange={onChange}
                min="3"
                max="20"
                className="ability-score-input"
              />
              <div className="ability-mod-badge">{formatModifier(modifier)}</div>
              <div className="ability-label-full">{ability.fullLabel}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default AbilityScores;