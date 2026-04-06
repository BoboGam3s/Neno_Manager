const numberingEngine = require('./src/services/numbering');
const { Avis } = require('./src/models');

async function test() {
  console.log('--- Numbering Engine Test ---');

  // 1. Get next number when DB is empty for current year
  const num1 = await numberingEngine.getNextNumber('AV');
  console.log(`Next number (empty): ${num1}`);

  // 2. Mock an entry
  await Avis.create({
    numero: num1,
    evenement_id: 1,
    date_generation: new Date(),
    statut: 'brouillon',
    version: 1,
    contenu_json: {}
  });
  console.log(`Created entry with number ${num1}`);

  // 3. Get next number
  const num2 = await numberingEngine.getNextNumber('AV');
  console.log(`Next number (after 1): ${num2}`);

  // Cleanup for test repeatability (optional)
  await Avis.destroy({ where: { numero: num1 } });
}

test().catch(err => {
  console.error(err);
  process.exit(1);
});
