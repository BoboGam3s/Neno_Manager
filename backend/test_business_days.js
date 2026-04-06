const businessDays = require('./src/services/businessDays');

async function test() {
  console.log('--- Business Day Engine Test ---');
  
  // Test 1: Weekend check
  const saturday = '2026-03-21';
  const isSatOpen = await businessDays.isBusinessDay(saturday);
  console.log(`Is Saturday ${saturday} open? ${isSatOpen} (Expected: false)`);

  // Test 2: Normal weekday check
  const monday = '2026-03-23';
  const isMonOpen = await businessDays.isBusinessDay(monday);
  console.log(`Is Monday ${monday} open? ${isMonOpen} (Expected: true)`);

  // Test 3: Offset check (J+3 from Friday)
  const friday = '2026-03-20';
  const jPlus3 = await businessDays.addBusinessDays(friday, 3);
  console.log(`J+3 from ${friday}: ${jPlus3} (Expected: 2026-03-25)`);

  // Test 4: Holiday check (if seeded)
  // Let's check 20th August (Revolution du Roi et du Peuple)
  const holiday = '2026-08-20';
  const isHolidayOpen = await businessDays.isBusinessDay(holiday);
  console.log(`Is holiday ${holiday} open? ${isHolidayOpen} (Expected: false)`);
}

test().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
