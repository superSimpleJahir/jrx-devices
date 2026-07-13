const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');

// Load environment variables from the project's .env.local
require('dotenv').config({ path: path.resolve(__dirname, '../../.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Error: Please define MONGODB_URI in your .env.local file.');
  process.exit(1);
}

// Define Schema inline to bypass ES module import constraints during CLI execution
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'sales-staff'], default: 'admin' }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connection successful.');

    // Check if an admin user already exists
    const adminExists = await User.findOne({ username: 'admin' });
    if (adminExists) {
      console.log('Seed skipped: Admin user "admin" already exists.');
      mongoose.connection.close();
      process.exit(0);
    }

    // Hash the password securely
    const hashedPassword = await bcrypt.hash('admin123', 12);

    // Create the default admin account
    await User.create({
      username: 'admin',
      email: 'admin@jrxdevices.com',
      password: hashedPassword,
      role: 'admin',
    });

    console.log('Seeding completed successfully!');
    console.log('---------------------------------');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('---------------------------------');

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding script failed with error:', error);
    process.exit(1);
  }
}

seed();
