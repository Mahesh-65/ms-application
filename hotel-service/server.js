const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Hotel = require('./models/Hotel');

// Load env vars
dotenv.config();

// Connect to database and seed
const startApp = async () => {
  await connectDB();
  await seedHotels();
};

const seedHotels = async () => {
  try {
    const count = await Hotel.countDocuments();
    if (count === 0) {
      console.log('Seeding default luxury hotels...');
      await Hotel.create([
        {
          name: 'Aurelia Maldives Lagoon Resort',
          description: 'A private sanctuary built over sapphire waters. Experience the ultimate in tropical luxury with glass-floor villas, infinite horizon views, and personal butler service dedicated to your every whim. Step directly from your deck into the warm Indian Ocean.',
          city: 'Maldives',
          address: 'Lagoon Atoll, Maldives Islands',
          rating: 5,
          images: [
            'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1200&q=80'
          ],
          amenities: ['Infinity Pool', 'Underwater Spa', 'Butler Service', 'Private Beach', 'Scuba Diving', 'Helipad'],
          rooms: [
            {
              name: 'Deluxe Ocean Overwater Villa',
              type: 'Deluxe',
              pricePerNight: 1200,
              capacity: 2,
              totalRooms: 10,
              description: 'Exquisite overwater living featuring glass floor viewports, private plunge pool, and direct ladder access to the coral lagoon.',
              amenities: ['Ocean View', 'Plunge Pool', 'Outdoor Shower', 'WiFi', 'Mini Bar']
            },
            {
              name: 'Presidential Lagoon Sanctuary',
              type: 'Presidential Suite',
              pricePerNight: 3500,
              capacity: 4,
              totalRooms: 3,
              description: 'Our premier estate featuring two master bedrooms, expansive outdoor deck, private wellness room, and dedicated butler 24/7.',
              amenities: ['Private Butler', 'Wellness Room', 'Infinity Pool', 'Ocean View', 'Kitchen']
            }
          ]
        },
        {
          name: 'Aurelia Paris Opera Sanctuary',
          description: 'Timeless Parisian elegance redefined. Situated in the heart of the historic district, this boutique residence offers private balconies framing the Eiffel Tower, Michelin-starred French dining, and vintage wine cellars curated for connoisseurs.',
          city: 'Paris',
          address: '24 Rue de la Paix, 75002 Paris, France',
          rating: 4.8,
          images: [
            'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80'
          ],
          amenities: ['Michelin Dining', 'Wine Cellar', 'Concierge', 'Fitness Club', 'Valet Parking', 'Rooftop Bar'],
          rooms: [
            {
              name: 'Classic Opera Double Room',
              type: 'Double',
              pricePerNight: 600,
              capacity: 2,
              totalRooms: 15,
              description: 'Gilded French decor with modern luxury integrations. Features high ceilings, marble bathrooms, and Courtyard views.',
              amenities: ['City View', 'Marble Bath', 'Espresso Machine', 'WiFi']
            },
            {
              name: 'Eiffel Skyline Suite',
              type: 'Deluxe',
              pricePerNight: 1800,
              capacity: 3,
              totalRooms: 5,
              description: 'Opulent suite featuring a private ironwork balcony facing the Eiffel Tower, separate salon, and walk-in dressing wardrobes.',
              amenities: ['Eiffel Tower View', 'Private Balcony', 'Separate Salon', 'Champagne Bar']
            }
          ]
        },
        {
          name: 'Aurelia Tokyo High-Rise Oasis',
          description: 'Sleek architectural design soaring above the Tokyo skyline. Experience a blend of minimalist zen gardens, high-altitude infinity pools overlooking Mount Fuji, and traditional tea ceremonies re-envisioned for the future.',
          city: 'Tokyo',
          address: '1-2-3 Otemachi, Chiyoda-ku, Tokyo, Japan',
          rating: 4.9,
          images: [
            'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'
          ],
          amenities: ['Zen Garden', 'High-Altitude Pool', 'Michelin Restaurant', 'Sky Lounge', 'Traditional Tea Room'],
          rooms: [
            {
              name: 'Zen Skyline Deluxe',
              type: 'Deluxe',
              pricePerNight: 800,
              capacity: 2,
              totalRooms: 20,
              description: 'Minimalist suite incorporating cedar wood finishes, tatami flooring elements, and floor-to-ceiling city views.',
              amenities: ['Skyline View', 'Tatami Area', 'Soaking Tub', 'WiFi']
            },
            {
              name: 'Emperor Fuji Residence',
              type: 'Presidential Suite',
              pricePerNight: 2400,
              capacity: 4,
              totalRooms: 2,
              description: 'Stunning corner suite offering double-aspect windows framing Mount Fuji, a private stone hot tub, and state of the art media room.',
              amenities: ['Mount Fuji View', 'Stone Hot Tub', 'Media Room', 'Skyline View']
            }
          ]
        }
      ]);
      console.log('Default luxury hotels seeded successfully!');
    }
  } catch (error) {
    console.error('Failed to seed default hotels:', error.message);
  }
};

startApp();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Mount routers
const hotels = require('./routes/hotelRoutes');
app.use('/api/hotels', hotels);

// Base route
app.get('/', (req, res) => {
  res.send('Hotel Service Running...');
});

const PORT = process.env.PORT || 5002;

app.listen(PORT, () => {
  console.log(`Hotel Service running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
