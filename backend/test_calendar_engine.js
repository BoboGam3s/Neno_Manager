const calendarEngine = require('./src/services/calendarEngine');
const { CalendriersType, EtapeCalendrierType } = require('./src/models');

async function test() {
  console.log('--- Calendar Engine Test ---');

  // 1. Create a dummy template if none exists
  let template = await CalendriersType.findOne({ where: { nom: 'Test Template' } });
  if (!template) {
    template = await CalendriersType.create({ nom: 'Test Template', evenement_id: 1 });
    await EtapeCalendrierType.bulkCreate([
      { calendrier_type_id: template.id, ordre: 1, libelle: 'Saisie J', offset_jours: 0, type_date: 'saisie' },
      { calendrier_type_id: template.id, ordre: 2, libelle: 'J+3', offset_jours: 3, type_date: 'calc_modif' },
      { calendrier_type_id: template.id, ordre: 3, libelle: 'J+5 (Fixed)', offset_jours: 5, type_date: 'calc_non_modif' }
    ]);
    console.log('Created test template.');
  }

  // 2. Generate instance steps from J = 2026-03-20 (Friday)
  const J = '2026-03-20';
  console.log(`Generating steps for J = ${J}...`);
  const steps = await calendarEngine.generateSteps(template.id, J);

  steps.forEach(s => {
    console.log(`Step ${s.ordre}: ${s.libelle} -> ${s.date_calculee} (Locked: ${s.is_locked})`);
  });
}

test().catch(err => {
  console.error(err);
  process.exit(1);
});
