const { JourFerie } = require('./src/models');

async function seedHolidays() {
  const holidays = [
    { date: '2026-01-01', libelle: "Jour de l'An", is_jour_doute: false },
    { date: '2026-01-11', libelle: "Manifeste de l'Indépendance", is_jour_doute: false },
    { date: '2026-03-20', libelle: "Aïd el-Fitr (Est.)", is_jour_doute: true },
    { date: '2026-03-21', libelle: "Aïd el-Fitr (Est.)", is_jour_doute: true },
    { date: '2026-05-01', libelle: "Fête du Travail", is_jour_doute: false },
    { date: '2026-05-27', libelle: "Aïd el-Adha (Est.)", is_jour_doute: true },
    { date: '2026-05-28', libelle: "Aïd el-Adha (Est.)", is_jour_doute: true },
    { date: '2026-06-16', libelle: "1er Moharram (Est.)", is_jour_doute: true },
    { date: '2026-07-30', libelle: "Fête du Trône", is_jour_doute: false },
    { date: '2026-08-14', libelle: "Allégeance Oued Eddahab", is_jour_doute: false },
    { date: '2026-08-20', libelle: "Révolution du Roi et du Peuple", is_jour_doute: false },
    { date: '2026-08-21', libelle: "Fête de la Jeunesse", is_jour_doute: false },
    { date: '2026-08-25', libelle: "Aïd el-Maoulid (Est.)", is_jour_doute: true },
    { date: '2026-08-26', libelle: "Aïd el-Maoulid (Est.)", is_jour_doute: true },
    { date: '2026-11-06', libelle: "Marche Verte", is_jour_doute: false },
    { date: '2026-11-18', libelle: "Fête de l'Indépendance", is_jour_doute: false }
  ];

  console.log('Seeding holidays...');
  for (const h of holidays) {
    await JourFerie.findOrCreate({
      where: { date: h.date },
      defaults: { nom: h.libelle, is_doute: h.is_jour_doute }
    });
  }
  console.log('Holidays seeded successfully.');
}

seedHolidays().catch(err => {
  console.error(err);
  process.exit(1);
});
