import React from 'react';
import './styles/description.css';

function DescriptionTab({ character, onChange }) {
  return (
    <div className="description-tab">
      <div className="description-row">
        <div className="description-column">
          <h3>📝 Личность</h3>
          <div className="description-field">
            <label>Особенности личности</label>
            <textarea
              name="traits"
              value={character.traits}
              onChange={onChange}
              placeholder="Опишите черты характера вашего персонажа"
              rows="4"
            />
          </div>

          <div className="description-field">
            <label>Идеалы</label>
            <textarea
              name="ideals"
              value={character.ideals}
              onChange={onChange}
              placeholder="Во что верит ваш персонаж"
              rows="3"
            />
          </div>

          <div className="description-field">
            <label>Узы</label>
            <textarea
              name="bonds"
              value={character.bonds}
              onChange={onChange}
              placeholder="Люди, места, события, важные для персонажа"
              rows="3"
            />
          </div>

          <div className="description-field">
            <label>Изъяны</label>
            <textarea
              name="flaws"
              value={character.flaws}
              onChange={onChange}
              placeholder="Слабости и недостатки персонажа"
              rows="3"
            />
          </div>
        </div>

        <div className="description-column">
          <h3>👤 Внешность</h3>
          <div className="appearance-grid">
            <div className="appearance-field">
              <label>Возраст</label>
              <input type="text" name="age" value={character.age} onChange={onChange} />
            </div>
            <div className="appearance-field">
              <label>Рост</label>
              <input type="text" name="height" value={character.height} onChange={onChange} />
            </div>
            <div className="appearance-field">
              <label>Вес</label>
              <input type="text" name="weight" value={character.weight} onChange={onChange} />
            </div>
            <div className="appearance-field">
              <label>Глаза</label>
              <input type="text" name="eyes" value={character.eyes} onChange={onChange} />
            </div>
            <div className="appearance-field">
              <label>Кожа</label>
              <input type="text" name="skin" value={character.skin} onChange={onChange} />
            </div>
            <div className="appearance-field">
              <label>Волосы</label>
              <input type="text" name="hair" value={character.hair} onChange={onChange} />
            </div>
          </div>

          <div className="description-field full-width">
            <label>Общее описание внешности</label>
            <textarea
              name="appearance"
              value={character.appearance}
              onChange={onChange}
              placeholder="Подробное описание внешности"
              rows="5"
            />
          </div>
        </div>
      </div>

      <div className="description-row">
        <div className="description-column full">
          <h3>📖 Предыстория</h3>
          <div className="description-field">
            <label>История вашего персонажа</label>
            <textarea
              name="backstory"
              value={character.backstory}
              onChange={onChange}
              placeholder="Расскажите историю вашего персонажа"
              rows="6"
            />
          </div>
        </div>
      </div>

      <div className="description-row">
        <div className="description-column">
          <h3>🤝 Союзники и организации</h3>
          <div className="description-field">
            <label>Важные люди и организации</label>
            <textarea
              name="alliesOrganizations"
              value={character.alliesOrganizations}
              onChange={onChange}
              placeholder="Опишите союзников и связи вашего персонажа"
              rows="4"
            />
          </div>
        </div>

        <div className="description-column">
          <h3>💎 Сокровища и реликвии</h3>
          <div className="description-field">
            <label>Ценные и особые предметы</label>
            <textarea
              name="treasures"
              value={character.treasures}
              onChange={onChange}
              placeholder="Опишите важные и ценные вещи"
              rows="4"
            />
          </div>
        </div>
      </div>

      <div className="description-row">
        <div className="description-column full">
          <h3>⭐ Прочие свойства и особенности</h3>
          <div className="description-field">
            <label>Дополнительная информация</label>
            <textarea
              name="features"
              value={character.features}
              onChange={onChange}
              placeholder="Другие важные детали о вашем персонаже"
              rows="4"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DescriptionTab;