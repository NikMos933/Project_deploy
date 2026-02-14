const fs = require('fs');
const path = require('path');

// npm install pdf-parse pdfjs-dist
let PDFDocument;
let getDocument;

try {
  // Пытаемся загрузить pdf-lib
  const pdfLib = require('pdf-lib');
  PDFDocument = pdfLib.PDFDocument;
} catch (e) {
  console.error('❌ Ошибка: pdf-lib не установлен');
  console.log('Установи зависимость:');
  console.log('npm install pdf-lib');
  process.exit(1);
}

/**
 * Основная функция для извлечения полей
 */
async function extractPdfFields(filePath) {
  try {
    // Проверяем что файл существует
    if (!fs.existsSync(filePath)) {
      console.error(`❌ Ошибка: Файл не найден: ${filePath}`);
      process.exit(1);
    }

    console.log(`📄 Читаю файл: ${filePath}\n`);

    // Читаем PDF
    const fileBuffer = fs.readFileSync(filePath);
    const pdfBytes = fileBuffer.buffer.slice(fileBuffer.byteOffset, fileBuffer.byteOffset + fileBuffer.byteLength);
    
    // Загружаем PDF документ
    const pdfDoc = await PDFDocument.load(pdfBytes);

    // Получаем форму
    const form = pdfDoc.getForm();
    const fields = form.getFields();

    if (fields.length === 0) {
      console.warn('⚠️  Внимание: PDF не содержит заполняемых полей');
      return;
    }

    console.log(`✅ Найдено ${fields.length} заполняемых полей:\n`);
    console.log('=' .repeat(80));

    // Группируем поля по типам
    const fieldsByType = {};

    fields.forEach((field, index) => {
      const fieldName = field.getName();
      const fieldType = field.constructor.name;
      
      if (!fieldsByType[fieldType]) {
        fieldsByType[fieldType] = [];
      }
      
      fieldsByType[fieldType].push(fieldName);

      // Выводим каждое поле с номером
      console.log(`${String(index + 1).padStart(3, '0')}. ${fieldName.padEnd(40)} [${fieldType}]`);
    });

    console.log('='.repeat(80));
    console.log('\n📊 Статистика по типам полей:\n');

    Object.entries(fieldsByType).forEach(([type, names]) => {
      console.log(`  ${type}: ${names.length} поле(й)`);
    });

    // Экспортируем в JSON
    const outputFileName = `${path.basename(filePath, path.extname(filePath))}-fields.json`;
    const outputPath = path.join(path.dirname(filePath), outputFileName);

    const fieldsData = {
      fileName: path.basename(filePath),
      totalFields: fields.length,
      fieldsByType: fieldsByType,
      allFields: fields.map(field => ({
        name: field.getName(),
        type: field.constructor.name
      })),
      exportedAt: new Date().toISOString()
    };

    fs.writeFileSync(outputPath, JSON.stringify(fieldsData, null, 2));
    console.log(`\n💾 Экспортировано в: ${outputPath}`);

    // Также создаём файл для копирования в код
    const jsFileName = `${path.basename(filePath, path.extname(filePath))}-fields.js`;
    const jsPath = path.join(path.dirname(filePath), jsFileName);

    const jsContent = `// Автоматически сгенерированный список полей PDF
// Файл: ${path.basename(filePath)}
// Дата: ${new Date().toISOString()}

export const pdfFields = {
  total: ${fields.length},
  fields: [
${fields.map(field => `    '${field.getName()}',`).join('\n')}
  ]
};

// Для использования в коде:
// import { pdfFields } from './pdfFields';
// pdfFields.fields.forEach(fieldName => {
//   setFieldValueSafe(form, fieldName, value);
// });
`;

    fs.writeFileSync(jsPath, jsContent);
    console.log(`💾 JS файл: ${jsPath}`);

    // Создаём CSV для анализа в Excel
    const csvFileName = `${path.basename(filePath, path.extname(filePath))}-fields.csv`;
    const csvPath = path.join(path.dirname(filePath), csvFileName);

    const csvContent = `№,Название поля,Тип
${fields.map((field, i) => `${i + 1},"${field.getName()}","${field.constructor.name}"`).join('\n')}
`;

    fs.writeFileSync(csvPath, csvContent);
    console.log(`📊 CSV файл: ${csvPath}`);

    console.log('\n✅ Готово!');

  } catch (error) {
    console.error('❌ Ошибка при обработке PDF:');
    console.error(error.message);
    process.exit(1);
  }
}

// Получаем путь к файлу из аргументов
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('📝 PDF Field Extractor\n');
  console.log('Использование:');
  console.log('  node extract-pdf-fields.js <path-to-pdf>\n');
  console.log('Пример:');
  console.log('  node extract-pdf-fields.js 5E_CharacterSheet_Fillable.pdf\n');
  console.log('Выходные файлы:');
  console.log('  - *-fields.json  (все данные о полях)');
  console.log('  - *-fields.js    (для импорта в код)');
  console.log('  - *-fields.csv   (для анализа в Excel)');
  process.exit(0);
}

const filePath = args[0];
extractPdfFields(filePath);