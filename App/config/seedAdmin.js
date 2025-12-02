require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const connectDB = require('./dbCon');

(async () => {
  try {
    await connectDB();

    const email = 'admin@yopmail.com';
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log('✅ Admin already exists:', email);
      return process.exit(0);
    }

    const hashed = await bcrypt.hash('Admin@123', 10);

    const admin = await User.create({
      firstName: 'Placerly',
      lastName: 'Admin',
      email,
      password: hashed,
      role: 'admin',
      phone: '9999999999',
      acceptedTerms: true,
      country: 'India'
    });

    console.log('🎉 Admin user created successfully:');
    console.log(`Email: ${email}`);
    console.log(`Password: Admin@123`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding admin:', err);
    process.exit(1);
  }
})();
