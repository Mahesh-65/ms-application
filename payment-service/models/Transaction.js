const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    required: [true, 'Please add a booking ID']
  },
  userId: {
    type: String,
    required: [true, 'Please add a user ID']
  },
  amount: {
    type: Number,
    required: [true, 'Please add an amount']
  },
  status: {
    type: String,
    enum: ['Success', 'Failed'],
    required: [true, 'Please add a transaction status']
  },
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  paymentMethod: {
    type: String,
    default: 'Credit Card'
  },
  cardBrand: {
    type: String,
    default: 'Visa'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Transaction', TransactionSchema);
