import React from 'react';

function Equipment({ equipment, onEquipmentChange, onEquipmentAdd, onEquipmentRemove }) {
  const totalWeight = equipment.reduce((sum, item) => {
    const weight = parseFloat(item.weight) || 0;
    const qty = parseInt(item.quantity) || 1;
    return sum + (weight * qty);
  }, 0);

  return (
    <section className="section equipment">
      <h2>🎒 Инвентарь</h2>
      
      <div className="inventory-stats">
        <div className="weight-stat">
          <span className="weight-label">Общий вес:</span>
          <span className="weight-value">{totalWeight.toFixed(1)} фунтов</span>
        </div>
      </div>
      
      <div className="items-list">
        {equipment.map((item, idx) => (
          <div key={idx} className="item-row equipment-row">
            <input
              type="text"
              placeholder="Название предмета"
              value={item.name}
              onChange={(e) => onEquipmentChange(idx, 'name', e.target.value)}
              className="item-field name-field"
            />
            <input
              type="number"
              placeholder="Кол-во"
              value={item.quantity}
              onChange={(e) => onEquipmentChange(idx, 'quantity', e.target.value)}
              className="item-field qty-field"
            />
            <input
              type="number"
              placeholder="Вес"
              value={item.weight}
              onChange={(e) => onEquipmentChange(idx, 'weight', e.target.value)}
              className="item-field weight-field"
              step="0.1"
            />
            <button onClick={() => onEquipmentRemove(idx)} className="btn-remove">✕</button>
          </div>
        ))}
      </div>
      
      <button onClick={onEquipmentAdd} className="btn-add-item">+ Предмет</button>
    </section>
  );
}

export default Equipment;