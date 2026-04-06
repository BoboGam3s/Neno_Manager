const { User } = require('./src/models');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
  try {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);
    
    await User.create({
      name: 'Administrateur',
      email: 'admin@nanomanager.com',
      password_hash: hash,
      role: 'admin'
    });
    
    console.log('Admin user created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
}

seedAdmin();
