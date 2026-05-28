const Booking = require('../models/Booking');
const axios = require('axios');

const hotelServiceUrl = process.env.HOTEL_SERVICE_URL || 'http://localhost:5002';

// Helper to check room availability
const checkRoomAvailabilityHelper = async (hotelId, roomId, checkInDate, checkOutDate) => {
  try {
    // 1. Fetch room details (specifically totalRooms) from Hotel Service
    const response = await axios.get(`${hotelServiceUrl}/api/hotels/${hotelId}`);
    if (!response.data || !response.data.success) {
      throw new Error('Hotel not found or service unavailable');
    }

    const hotel = response.data.data;
    const room = hotel.rooms.find(r => r._id.toString() === roomId.toString());
    
    if (!room) {
      throw new Error('Room type not found in this hotel');
    }

    const totalRoomsLimit = room.totalRooms;

    // 2. Count overlapping bookings in Booking DB that are active (Pending or Confirmed)
    const overlappingBookings = await Booking.find({
      hotelId,
      roomId,
      status: { $in: ['Pending', 'Confirmed'] },
      $and: [
        { checkInDate: { $lt: new Date(checkOutDate) } },
        { checkOutDate: { $gt: new Date(checkInDate) } }
      ]
    });

    const bookedCount = overlappingBookings.length;
    const availableRooms = totalRoomsLimit - bookedCount;

    return {
      available: availableRooms > 0,
      totalRooms: totalRoomsLimit,
      bookedCount,
      availableRooms,
      pricePerNight: room.pricePerNight,
      roomName: room.name,
      hotelName: hotel.name
    };
  } catch (error) {
    console.error('Error checking room availability:', error.message);
    throw error;
  }
};

// @desc    Check room availability
// @route   POST /api/bookings/check-availability
// @access  Public
exports.checkAvailability = async (req, res) => {
  try {
    const { hotelId, roomId, checkInDate, checkOutDate } = req.body;

    if (!hotelId || !roomId || !checkInDate || !checkOutDate) {
      return res.status(400).json({ success: false, message: 'Please provide hotelId, roomId, checkInDate, and checkOutDate' });
    }

    const availability = await checkRoomAvailabilityHelper(hotelId, roomId, checkInDate, checkOutDate);

    res.status(200).json({
      success: true,
      data: availability
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new booking (locks room as Pending)
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { hotelId, roomId, checkInDate, checkOutDate, guestName, guestEmail } = req.body;

    if (!hotelId || !roomId || !checkInDate || !checkOutDate || !guestName || !guestEmail) {
      return res.status(400).json({ success: false, message: 'All booking fields are required' });
    }

    // Check availability first
    const availability = await checkRoomAvailabilityHelper(hotelId, roomId, checkInDate, checkOutDate);

    if (!availability.available) {
      return res.status(400).json({ success: false, message: 'The requested room is not available for the selected dates' });
    }

    // Calculate total price
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const differenceInTime = end.getTime() - start.getTime();
    const differenceInDays = Math.ceil(differenceInTime / (1000 * 3600 * 24));

    if (differenceInDays <= 0) {
      return res.status(400).json({ success: false, message: 'Check-out date must be after check-in date' });
    }

    const totalPrice = availability.pricePerNight * differenceInDays;

    // Create booking (Defaults to Pending)
    const booking = await Booking.create({
      userId: req.user.id,
      hotelId,
      roomId,
      checkInDate: new Date(checkInDate),
      checkOutDate: new Date(checkOutDate),
      totalPrice,
      status: 'Pending',
      guestName,
      guestEmail
    });

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get bookings of current logged in user
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id }).sort('-createdAt');

    // Enhance bookings with hotel/room details from Hotel Service for rich UI
    const enhancedBookings = await Promise.all(
      bookings.map(async (booking) => {
        try {
          const hotelResponse = await axios.get(`${hotelServiceUrl}/api/hotels/${booking.hotelId}`);
          const hotel = hotelResponse.data.data;
          const room = hotel.rooms.find(r => r._id.toString() === booking.roomId.toString());
          return {
            ...booking.toJSON(),
            hotelName: hotel.name,
            hotelCity: hotel.city,
            hotelImage: hotel.images[0] || '',
            roomName: room ? room.name : 'Unknown Room'
          };
        } catch (e) {
          return {
            ...booking.toJSON(),
            hotelName: 'Luxury Hotel Ref',
            hotelCity: 'Exclusive Location',
            hotelImage: '',
            roomName: 'Suite'
          };
        }
      })
    );

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: enhancedBookings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get booking details
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify user ownership or admin status
    if (booking.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to view this booking' });
    }

    // Enhance with hotel details
    let hotelName = 'Luxury Hotel Ref';
    let hotelCity = 'Exclusive Location';
    let roomName = 'Room';
    try {
      const hotelResponse = await axios.get(`${hotelServiceUrl}/api/hotels/${booking.hotelId}`);
      const hotel = hotelResponse.data.data;
      const room = hotel.rooms.find(r => r._id.toString() === booking.roomId.toString());
      hotelName = hotel.name;
      hotelCity = hotel.city;
      roomName = room ? room.name : 'Unknown Room';
    } catch (e) {
      console.warn('Could not fetch hotel details for getBooking response');
    }

    res.status(200).json({
      success: true,
      data: {
        ...booking.toJSON(),
        hotelName,
        hotelCity,
        roomName
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel booking
// @route   POST /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify user ownership or admin status
    if (booking.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all bookings (Admin only)
// @route   GET /api/bookings/admin/all
// @access  Private/Admin
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort('-createdAt');

    const enhancedBookings = await Promise.all(
      bookings.map(async (booking) => {
        try {
          const hotelResponse = await axios.get(`${hotelServiceUrl}/api/hotels/${booking.hotelId}`);
          const hotel = hotelResponse.data.data;
          const room = hotel.rooms.find(r => r._id.toString() === booking.roomId.toString());
          return {
            ...booking.toJSON(),
            hotelName: hotel.name,
            roomName: room ? room.name : 'Unknown Room'
          };
        } catch (e) {
          return {
            ...booking.toJSON(),
            hotelName: 'Luxury Hotel Ref',
            roomName: 'Suite'
          };
        }
      })
    );

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: enhancedBookings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update booking status (Internal endpoint called by Payment Service / Admin)
// @route   PUT /api/bookings/:id/status
// @access  Public (Will secure via checking headers/JWT if needed, or simply shared secret, or local validation)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, paymentId } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (status) {
      booking.status = status;
    }
    if (paymentId) {
      booking.paymentId = paymentId;
    }

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
