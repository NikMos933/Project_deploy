import React from 'react';

function Attacks({ attacks, onAttackChange, onAttackAdd, onAttackRemove }) {
  return (
    <section className="section attacks">
      <h2>⚡ Атаки</h2>
      
      <div className="items-list">
        {attacks.map((attack, idx) => (
          <div key={idx} className="item-row attack-row">
            <input
              type="text"
              placeholder="Название атаки"
              value={attack.name}
              onChange={(e) => onAttackChange(idx, 'name', e.target.value)}
              className="item-field name-field"
            />
            <input
              type="text"
              placeholder="Бонус"
              value={attack.bonus}
              onChange={(e) => onAttackChange(idx, 'bonus', e.target.value)}
              className="item-field short-field"
            />
            <input
              type="text"
              placeholder="Урон"
              value={attack.damage}
              onChange={(e) => onAttackChange(idx, 'damage', e.target.value)}
              className="item-field short-field"
            />
            <input
              type="text"
              placeholder="Тип"
              value={attack.type}
              onChange={(e) => onAttackChange(idx, 'type', e.target.value)}
              className="item-field short-field"
            />
            <button onClick={() => onAttackRemove(idx)} className="btn-remove">✕</button>
          </div>
        ))}
      </div>
      
      <button onClick={onAttackAdd} className="btn-add-item">+ Атака</button>
    </section>
  );
}

export default Attacks;