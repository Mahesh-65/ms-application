const express = require('express');
const {
  processPayment,
  getTransactionHistory,
  getInvoice
} = require('../controllers/paymentController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

router.post('/process', protect, processPayment);
router.get('/history', protect, getTransactionHistory);
router.get('/invoice/:bookingId', protect, getInvoice);

module.exports = router;
