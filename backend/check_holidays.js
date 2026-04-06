const { JourFerie } = require('./src/models');

async function checkHolidays() {
  const count = await JourFerie.count();
  console.log(`Total holidays in DB: ${count}`);
  
  const holidays = await JourFerie.findAll({ limit: 10 });
  console.log('Sample holidays:');
  holidays.forEach(h => {
    console.log(`${h.date} - ${h.libelle} (Doute: ${h.is_jour_doute})`);
  });
}

checkHolidays().catch(err => {
  console.error(err);
  process.exit(1);
});
