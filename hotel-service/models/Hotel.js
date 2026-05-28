const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a room name']
  },
  type: {
    type: String,
    required: [true, 'Please add a room type'],
    enum: ['Single', 'Double', 'Deluxe', 'Presidential Suite']
  },
  pricePerNight: {
    type: Number,
    required: [true, 'Please add room price per night']
  },
  capacity: {
    type: Number,
    required: [true, 'Please add room guest capacity']
  },
  totalRooms: {
    type: Number,
    required: [true, 'Please add the total number of rooms available']
  },
  description: {
    type: String
  },
  amenities: {
    type: [String],
    default: []
  }
});

const HotelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a hotel name'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  city: {
    type: String,
    required: [true, 'Please add a city'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'Please add an address']
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating must be at most 5'],
    required: [true, 'Please add a rating']
  },
  images: {
    type: [String],
    default: []
  },
  amenities: {
    type: [String],
    default: []
  },
  rooms: [RoomSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Hotel', HotelSchema);
