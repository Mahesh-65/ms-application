const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: [true, 'Please add a user ID']
  },
  hotelId: {
    type: String,
    required: [true, 'Please add a hotel ID']
  },
  roomId: {
    type: String,
    required: [true, 'Please add a room ID']
  },
  checkInDate: {
    type: Date,
    required: [true, 'Please add a check-in date']
  },
  checkOutDate: {
    type: Date,
    required: [true, 'Please add a check-out date']
  },
  totalPrice: {
    type: Number,
    required: [true, 'Please add a total price']
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled'],
    default: 'Pending'
  },
  guestName: {
    type: String,
    required: [true, 'Please add a guest name']
  },
  guestEmail: {
    type: String,
    required: [true, 'Please add a guest email']
  },
  paymentId: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Booking', BookingSchema);
