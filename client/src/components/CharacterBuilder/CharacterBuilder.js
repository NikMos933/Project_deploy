import React, { useState, useEffect } from 'react';
import Step1Basic from './steps/Step1Basic';
import Step2Abilities from './steps/Step2Abilities';
import Step3Skills from './steps/Step3Skills';
import Step4Spells from './steps/Step4Spells';
import Step5Equipment from './steps/Step5Equipment';
import Step6Personality from './steps/Step6Personality';
import Step7Summary from './steps/Step7Summary';
import styles from './CharacterBuilder.module.css'; // если есть стили

// Начальное состояние персонажа
const initialCharacter = {
  name: '',
  classIndex: '',
  race: '',
  background: '',
  abilityScores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  alignment: '',
  level: 1,
  experience: 0,
  hitPoints: 0,
  armorClass: 10,
  selectedSkills: [],
  selectedSpells: [],
  selectedCantrips: [],
  selectedEquipment: [],
  personality: {
    traits: '',
    ideals: '',
    bonds: '',
    flaws: '',
    appearance: '',
    backstory: ''
  }
};

function CharacterBuilder({ initialCharacter: propCharacter, onNavigate}) {
  // Состояние
  const [character, setCharacter] = useState(propCharacter || initialCharacter);
  const [step, setStep] = useState(1);
  const [validationErrors, setValidationErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  // AUTOSAVE: helper to compute storage key
  const getDraftKey = () => {
    return (propCharacter && propCharacter.id)
      ? `char-builder-draft-${propCharacter.id}`
      : 'char-builder-draft';
  };

  // AUTOSAVE: load draft from localStorage on mount
  useEffect(() => {
    try {
      const key = getDraftKey();
      const raw = localStorage.getItem(key);
      if (raw) {
        const draft = JSON.parse(raw);
        if (draft.character) setCharacter(draft.character);
        if (draft.step) setStep(draft.step);
      }
    } catch (e) {
      console.warn('Не удалось восстановить черновик:', e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // AUTOSAVE: persist draft to localStorage on changes
  useEffect(() => {
    try {
      const key = getDraftKey();
      const draft = { character, step, updatedAt: Date.now() };
      localStorage.setItem(key, JSON.stringify(draft));
    } catch (e) {
      console.warn('Не удалось сохранить черновик:', e);
    }
  }, [character, step]);

  // AUTOSAVE: clear draft helper (call after final save if desired)
  const clearDraft = () => {
    try {
      const key = getDraftKey();
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('Не удалось очистить черновик:', e);
    }
  };

  // Обновление данных персонажа
  const updateCharacter = (updates) => {
    setCharacter(prev => ({ ...prev, ...updates }));
    setValidationErrors([]); // Сбрасываем ошибки при изменении
  };

  // Обновление конкретного поля
  const updateField = (field, value) => {
    updateCharacter({ [field]: value });
  };

  // Обновление характеристик
  const updateAbilityScore = (ability, value) => {
    const numValue = parseInt(value) || 10;
    updateCharacter({
      abilityScores: { ...character.abilityScores, [ability]: numValue }
    });
  };

  // Навигация
  const goToNextStep = () => {
    // Здесь будет валидация шага
    setStep(prev => prev + 1);
  };

  const goToPreviousStep = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleSave = () => {
    if (onSave) {
      onSave(character);
    }
  };

  const handleCancel = () => {
    clearDraft();
    if (onCancel) {
      onCancel();
    } else if (onNavigate) {
      onNavigate('home');
    }
  };

  // Рендерим текущий шаг
  const renderCurrentStep = () => {
    const commonProps = {
      character,
      updateCharacter,
      updateField,
      updateAbilityScore,
      validationErrors,
      setValidationErrors,
      onNavigate
    };

    const navigationProps = {
      onNext: goToNextStep,
      onBack: goToPreviousStep
    };

    switch (step) {
      case 1:
        return <Step1Basic {...commonProps} {...navigationProps} />;
      case 2:
        return <Step2Abilities {...commonProps} {...navigationProps} />;
      case 3:
        return <Step3Skills {...commonProps} {...navigationProps} />;
      case 4:
        return <Step4Spells {...commonProps} {...navigationProps} />;
      case 5:
        return <Step5Equipment {...commonProps} {...navigationProps} />;
      case 6:
        return <Step6Personality {...commonProps} {...navigationProps} />;
      case 7:
        return (
          <Step7Summary
            {...commonProps}
            onBack={goToPreviousStep}
            loading={loading}
            setLoading={setLoading}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.characterBuilder}>
      {/* Прогресс бар (опционально) */}
      <div className={styles.progressBar}>
        {[1, 2, 3, 4, 5, 6, 7].map(stepNum => (
          <div
            key={stepNum}
            className={`${styles.progressStep} ${step >= stepNum ? styles.active : ''}`}
          >
            {stepNum}
          </div>
        ))}
      </div>

      {/* Текущий шаг */}
      {renderCurrentStep()}
    </div>
  );
}

export default CharacterBuilder;