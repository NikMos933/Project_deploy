import React from 'react';
import styles from '../CharacterBuilder.module.css';

function Step6Personality({ 
  character, 
  updateField, 
  onNext, 
  onBack 
}) {
  const personality = character.personality || {};
  
  // Обновление поля личности
  const handlePersonalityChange = (field, value) => {
    updateField('personality', {
      ...personality,
      [field]: value
    });
  };
  
  // Счетчики символов
  const getCharCount = (text) => {
    return text?.length || 0;
  };
  
  // Подсказки для каждого поля
  const fieldHints = {
    traits: 'Пример: "Всегда стараюсь помочь нуждающимся", "Болтлив и любопытен"',
    ideals: 'Пример: "Добро превыше всего", "Знания должны быть доступны всем"',
    bonds: 'Пример: "Хранитель семейной реликвии", "Ищу пропавшего брата"',
    flaws: 'Пример: "Доверяю незнакомцам слишком легко", "Жадный до золота"',
    appearance: 'Пример: "Шрамы на лице, седые волосы, пронзительный взгляд"',
    backstory: 'Опишите историю персонажа до начала приключений'
  };

  return (
    <div className={styles.stepContainer}>
      <h2 className={styles.stepTitle}>Шаг 6: Личность и предыстория</h2>
      <p className={styles.stepDescription}>
        Опишите характер и историю вашего персонажа. Все поля опциональны, но помогут отыгрывать роль.
      </p>
      
      {/* Подсказки по заполнению */}
      <div className={styles.personalityTips}>
        <h4>📝 Советы по заполнению:</h4>
        <ul className={styles.tipsList}>
          <li><strong>Черты характера:</strong> Как персонаж ведет себя в обычной жизни</li>
          <li><strong>Идеалы:</strong> Во что верит, что считает правильным</li>
          <li><strong>Привязанности:</strong> Люди, места, вещи, которые важны</li>
          <li><strong>Слабости:</strong> Недостатки, страхи, вредные привычки</li>
          <li><strong>Внешность:</strong> Заметные детали, стиль одежды</li>
          <li><strong>Предыстория:</strong> События до начала приключений</li>
        </ul>
      </div>
      
      {/* Поля формы */}
      <div className={styles.personalityGrid}>
        {/* Черты характера */}
        <div className={styles.personalityField}>
          <label className={styles.personalityLabel}>
            Черты характера
            <span className={styles.charCount}>
              {getCharCount(personality.traits)}/500
            </span>
          </label>
          <textarea
            className={styles.personalityTextarea}
            value={personality.traits || ''}
            onChange={(e) => handlePersonalityChange('traits', e.target.value)}
            placeholder={fieldHints.traits}
            maxLength={500}
            rows={4}
          />
          <div className={styles.fieldHint}>{fieldHints.traits}</div>
        </div>
        
        {/* Идеалы */}
        <div className={styles.personalityField}>
          <label className={styles.personalityLabel}>
            Идеалы
            <span className={styles.charCount}>
              {getCharCount(personality.ideals)}/300
            </span>
          </label>
          <textarea
            className={styles.personalityTextarea}
            value={personality.ideals || ''}
            onChange={(e) => handlePersonalityChange('ideals', e.target.value)}
            placeholder={fieldHints.ideals}
            maxLength={300}
            rows={3}
          />
          <div className={styles.fieldHint}>{fieldHints.ideals}</div>
        </div>
        
        {/* Привязанности */}
        <div className={styles.personalityField}>
          <label className={styles.personalityLabel}>
            Привязанности
            <span className={styles.charCount}>
              {getCharCount(personality.bonds)}/300
            </span>
          </label>
          <textarea
            className={styles.personalityTextarea}
            value={personality.bonds || ''}
            onChange={(e) => handlePersonalityChange('bonds', e.target.value)}
            placeholder={fieldHints.bonds}
            maxLength={300}
            rows={3}
          />
          <div className={styles.fieldHint}>{fieldHints.bonds}</div>
        </div>
        
        {/* Слабости */}
        <div className={styles.personalityField}>
          <label className={styles.personalityLabel}>
            Слабости
            <span className={styles.charCount}>
              {getCharCount(personality.flaws)}/300
            </span>
          </label>
          <textarea
            className={styles.personalityTextarea}
            value={personality.flaws || ''}
            onChange={(e) => handlePersonalityChange('flaws', e.target.value)}
            placeholder={fieldHints.flaws}
            maxLength={300}
            rows={3}
          />
          <div className={styles.fieldHint}>{fieldHints.flaws}</div>
        </div>
        
        {/* Внешность */}
        <div className={styles.personalityField}>
          <label className={styles.personalityLabel}>
            Внешность
            <span className={styles.charCount}>
              {getCharCount(personality.appearance)}/400
            </span>
          </label>
          <textarea
            className={styles.personalityTextarea}
            value={personality.appearance || ''}
            onChange={(e) => handlePersonalityChange('appearance', e.target.value)}
            placeholder={fieldHints.appearance}
            maxLength={400}
            rows={4}
          />
          <div className={styles.fieldHint}>{fieldHints.appearance}</div>
        </div>
        
        {/* Предыстория */}
        <div className={`${styles.personalityField} ${styles.fullWidth}`}>
          <label className={styles.personalityLabel}>
            Предыстория
            <span className={styles.charCount}>
              {getCharCount(personality.backstory)}/2000
            </span>
          </label>
          <textarea
            className={`${styles.personalityTextarea} ${styles.largeTextarea}`}
            value={personality.backstory || ''}
            onChange={(e) => handlePersonalityChange('backstory', e.target.value)}
            placeholder={fieldHints.backstory}
            maxLength={2000}
            rows={8}
          />
          <div className={styles.fieldHint}>{fieldHints.backstory}</div>
        </div>
      </div>
      
      {/* Предпросмотр */}
      <div className={styles.personalityPreview}>
        <h4>Предпросмотр личности:</h4>
        <div className={styles.previewContent}>
          {personality.traits || personality.ideals || personality.bonds || 
           personality.flaws || personality.appearance || personality.backstory ? (
            <>
              {personality.traits && (
                <div className={styles.previewSection}>
                  <h5>Черты характера:</h5>
                  <p>{personality.traits}</p>
                </div>
              )}
              {personality.ideals && (
                <div className={styles.previewSection}>
                  <h5>Идеалы:</h5>
                  <p>{personality.ideals}</p>
                </div>
              )}
              {personality.bonds && (
                <div className={styles.previewSection}>
                  <h5>Привязанности:</h5>
                  <p>{personality.bonds}</p>
                </div>
              )}
              {personality.flaws && (
                <div className={styles.previewSection}>
                  <h5>Слабости:</h5>
                  <p>{personality.flaws}</p>
                </div>
              )}
              {personality.appearance && (
                <div className={styles.previewSection}>
                  <h5>Внешность:</h5>
                  <p>{personality.appearance}</p>
                </div>
              )}
            </>
          ) : (
            <p className={styles.noPreviewText}>
              Заполните поля выше, чтобы увидеть предпросмотр
            </p>
          )}
        </div>
      </div>
      
      {/* Навигация */}
      <div className={styles.navigation}>
        <button 
          onClick={onBack}
          className={styles.btnSecondary}
        >
          ← Назад: Снаряжение
        </button>
        
        <button 
          onClick={onNext}
          className={styles.btnPrimary}
        >
          Далее: Обзор и сохранение →
        </button>
      </div>
    </div>
  );
}

export default Step6Personality;