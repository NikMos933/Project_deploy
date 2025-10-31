import React, { useState } from 'react';
import './styles/spells.css';

function SpellsTab({ character, onChange, onSpellChange, onSpellAdd, onSpellRemove }) {
  const [spellFilter, setSpellFilter] = useState('all');

  const spellsByLevel = {
    0: character.spells.filter(s => s.level === '0'),
    1: character.spells.filter(s => s.level === '1'),
    2: character.spells.filter(s => s.level === '2'),
    3: character.spells.filter(s => s.level === '3'),
    4: character.spells.filter(s => s.level === '4'),
    5: character.spells.filter(s => s.level === '5'),
    6: character.spells.filter(s => s.level === '6'),
    7: character.spells.filter(s => s.level === '7'),
    8: character.spells.filter(s => s.level === '8'),
    9: character.spells.filter(s => s.level === '9')
  };

  return (
    <div className="spells-tab">
      <div className="spells-header">
        <h2>📚 Книга заклинаний</h2>
        <button onClick={onSpellAdd} className="btn-add-spell">
          + Добавить заклинание
        </button>
      </div>

      <div className="spell-slots">
        <div className="slot-field">
          <label>Модификатор заклинаний</label>
          <input
            type="text"
            name="spellModifier"
            value={character.spellModifier || '+0'}
            onChange={onChange}
            placeholder="+0"
          />
        </div>
        <div className="slot-field">
          <label>Сложность спаса</label>
          <input
            type="number"
            name="spellDC"
            value={character.spellDC || 10}
            onChange={onChange}
            min="8"
          />
        </div>
      </div>

      <div className="spells-list">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(level => (
          <div key={level} className="spell-level-group">
            <h3>
              {level === 0 ? '0️⃣ Трюки' : `${level}️⃣ Уровень ${level}`}
            </h3>

            <div className="spells-in-level">
              {spellsByLevel[level].length === 0 ? (
                <div className="no-spells">Нет заклинаний</div>
              ) : (
                spellsByLevel[level].map((spell, idx) => {
                  const globalIdx = character.spells.findIndex(
                    s => s.name === spell.name && s.level === spell.level
                  );

                  return (
                    <div key={idx} className="spell-item">
                      <input
                        type="text"
                        placeholder="Название"
                        value={spell.name}
                        onChange={(e) => onSpellChange(globalIdx, 'name', e.target.value)}
                        className="spell-name"
                      />

                      <input
                        type="text"
                        placeholder="Школа (Эвокация и т.д.)"
                        value={spell.school}
                        onChange={(e) => onSpellChange(globalIdx, 'school', e.target.value)}
                        className="spell-school"
                      />

                      <div className="spell-controls">
                        <label>
                          <input
                            type="checkbox"
                            checked={spell.prepared || false}
                            onChange={(e) => {
                              const newSpells = [...character.spells];
                              newSpells[globalIdx].prepared = e.target.checked;
                            }}
                          />
                          Подготовлено
                        </label>

                        <button
                          onClick={() => onSpellRemove(globalIdx)}
                          className="btn-remove-spell"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SpellsTab;