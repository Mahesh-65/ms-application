const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('./models/User');

// Load env vars
dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/auth_db');
    console.log(`MongoDB Connected (Auth DB): ${conn.connection.host}`);
    await seedUsers();
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

const seedUsers = async () => {
  try {
    const count = await User.countDocuments();
    if (count === 0) {
      console.log('Seeding default administrator and guest accounts...');
      // Admin
      await User.create({
        name: 'Aurelia Admin',
        email: 'admin@aurelia.com',
        password: 'password123',
        role: 'admin'
      });
      // Guest
      await User.create({
        name: 'Elena Rostova',
        email: 'guest@aurelia.com',
        password: 'password123',
        role: 'user'
      });
      console.log('Default accounts seeded successfully!');
      console.log('Credentials: admin@aurelia.com / password123 (Admin) and guest@aurelia.com / password123 (Guest)');
    }
  } catch (error) {
    console.error('Failed to seed default accounts:', error.message);
  }
};

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Mount routers
const auth = require('./routes/authRoutes');
app.use('/api/auth', auth);

// Base route
app.get('/', (req, res) => {
  res.send('Auth Service Running...');
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Auth Service running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
