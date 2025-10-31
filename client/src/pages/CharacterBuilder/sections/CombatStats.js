import React from 'react';

function CombatStats({ character, onChange }) {
  return (
    <section className="section combat-stats">
      <h2>⚔️ Боевые характеристики</h2>
      
      <div className="combat-stats-grid">
        <div className="stat-card">
          <div className="stat-label">КБ</div>
          <input
            type="number"
            name="armorClass"
            value={character.armorClass}
            onChange={onChange}
            min="1"
          />
        </div>

        <div className="stat-card">
          <div className="stat-label">Инициатива</div>
          <input
            type="number"
            name="initiative"
            value={character.initiative}
            onChange={onChange}
          />
        </div>

        <div className="stat-card">
          <div className="stat-label">Скорость</div>
          <input
            type="number"
            name="speed"
            value={character.speed}
            onChange={onChange}
          />
        </div>

        <div className="stat-card">
          <div className="stat-label">Бонус</div>
          <input
            type="number"
            name="proficiencyBonus"
            value={character.proficiencyBonus}
            onChange={onChange}
          />
        </div>
      </div>

      <div className="health-stats">
        <div className="health-card max-hp">
          <label>Макс. ПЗ</label>
          <input
            type="number"
            name="maxHp"
            value={character.maxHp}
            onChange={onChange}
            min="1"
          />
        </div>

        <div className="health-card current-hp">
          <label>Текущее ПЗ</label>
          <input
            type="number"
            name="currentHp"
            value={character.currentHp}
            onChange={onChange}
          />
        </div>

        <div className="health-card temp-hp">
          <label>Врем. ПЗ</label>
          <input
            type="number"
            name="temporaryHp"
            value={character.temporaryHp}
            onChange={onChange}
          />
        </div>
      </div>
    </section>
  );
}

export default CombatStats;