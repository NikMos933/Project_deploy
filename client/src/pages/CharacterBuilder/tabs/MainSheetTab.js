import React from 'react';
import './styles/mainSheet.css';

// Компоненты секций
import BasicInfo from '../sections/BasicInfo';
import AbilityScores from '../sections/AbilityScores';
import CombatStats from '../sections/CombatStats';
import Skills from '../sections/Skills';
import Attacks from '../sections/Attacks';
import Equipment from '../sections/Equipment';

function MainSheetTab({
  character,
  onChange,
  onSkillChange,
  onAttackChange,
  onAttackAdd,
  onAttackRemove,
  onEquipmentChange,
  onEquipmentAdd,
  onEquipmentRemove
}) {
  return (
    <div className="main-sheet-tab">
      <div className="sheet-row">
        <div className="sheet-column column-wide">
          <BasicInfo character={character} onChange={onChange} />
        </div>
      </div>

      <div className="sheet-row">
        <div className="sheet-column column-half">
          <AbilityScores character={character} onChange={onChange} />
        </div>
        <div className="sheet-column column-half">
          <CombatStats character={character} onChange={onChange} />
        </div>
      </div>

      <div className="sheet-row">
        <div className="sheet-column column-wide">
          <Skills character={character} onSkillChange={onSkillChange} />
        </div>
      </div>

      <div className="sheet-row">
        <div className="sheet-column column-half">
          <Attacks
            attacks={character.attacks}
            onAttackChange={onAttackChange}
            onAttackAdd={onAttackAdd}
            onAttackRemove={onAttackRemove}
          />
        </div>
        <div className="sheet-column column-half">
          <Equipment
            equipment={character.equipment}
            onEquipmentChange={onEquipmentChange}
            onEquipmentAdd={onEquipmentAdd}
            onEquipmentRemove={onEquipmentRemove}
          />
        </div>
      </div>
    </div>
  );
}

export default MainSheetTab;