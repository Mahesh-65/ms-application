const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Mount routers
const bookings = require('./routes/bookingRoutes');
app.use('/api/bookings', bookings);

// Base route
app.get('/', (req, res) => {
  res.send('Booking Service Running...');
});

const PORT = process.env.PORT || 5003;

app.listen(PORT, () => {
  console.log(`Booking Service running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
