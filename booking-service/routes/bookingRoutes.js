const express = require('express');
const {
  checkAvailability,
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking,
  getAllBookings,
  updateBookingStatus
} = require('../controllers/bookingController');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/check-availability', checkAvailability);
router.post('/', protect, createBooking);
router.get('/my-bookings', protect, getMyBookings);
router.get('/admin/all', protect, authorize('admin'), getAllBookings);

router.get('/:id', protect, getBooking);
router.post('/:id/cancel', protect, cancelBooking);
router.put('/:id/status', updateBookingStatus); // Internal endpoint for payment webhook simulation

module.exports = router;
