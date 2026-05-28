const Transaction = require('../models/Transaction');
const axios = require('axios');

const bookingServiceUrl = process.env.BOOKING_SERVICE_URL || 'http://localhost:5003';

// @desc    Simulate card payment processing
// @route   POST /api/payments/process
// @access  Private
exports.processPayment = async (req, res) => {
  try {
    const { bookingId, amount, cardNumber, cardBrand } = req.body;

    if (!bookingId || !amount || !cardNumber) {
      return res.status(400).json({ success: false, message: 'bookingId, amount, and cardNumber are required' });
    }

    // 1. Simulating payment gateway logic
    // Card ending in "0000" triggers Failure, others trigger Success
    const isSuccess = !cardNumber.endsWith('0000');
    const transactionStatus = isSuccess ? 'Success' : 'Failed';
    const txId = 'tx_' + Math.random().toString(36).substr(2, 9).toUpperCase();

    // 2. Save transaction to Database
    const transaction = await Transaction.create({
      bookingId,
      userId: req.user.id,
      amount,
      status: transactionStatus,
      transactionId: txId,
      paymentMethod: 'Credit Card',
      cardBrand: cardBrand || 'Visa'
    });

    // 3. Update booking status in Booking Service
    const bookingStatus = isSuccess ? 'Confirmed' : 'Cancelled';
    try {
      await axios.put(`${bookingServiceUrl}/api/bookings/${bookingId}/status`, {
        status: bookingStatus,
        paymentId: transaction._id.toString()
      });
    } catch (bookingError) {
      console.error('Failed to notify Booking Service of payment status:', bookingError.message);
      // Even if notification fails, we return the transaction outcome
    }

    res.status(200).json({
      success: isSuccess,
      message: isSuccess ? 'Payment processed successfully' : 'Payment failed. Transaction declined by issuer',
      data: transaction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get transaction history for user
// @route   GET /api/payments/history
// @access  Private
exports.getTransactionHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id }).sort('-createdAt');
    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get detailed invoice metadata for booking
// @route   GET /api/payments/invoice/:bookingId
// @access  Private
exports.getInvoice = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ bookingId: req.params.bookingId });
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction record not found for this booking' });
    }

    // Call Booking Service to get booking details
    let bookingDetails = null;
    try {
      const token = req.headers.authorization;
      const bookingResponse = await axios.get(`${bookingServiceUrl}/api/bookings/${req.params.bookingId}`, {
        headers: {
          Authorization: token
        }
      });
      bookingDetails = bookingResponse.data.data;
    } catch (bookingErr) {
      console.error('Could not fetch booking details for invoice:', bookingErr.message);
    }

    res.status(200).json({
      success: true,
      data: {
        transaction,
        booking: bookingDetails
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
