const Hotel = require('../models/Hotel');

// @desc    Get all hotels (with search filters)
// @route   GET /api/hotels
// @access  Public
exports.getHotels = async (req, res) => {
  try {
    const query = {};

    // Search by city (case-insensitive match)
    if (req.query.city) {
      query.city = { $regex: req.query.city, $options: 'i' };
    }

    // Filter by minimum rating
    if (req.query.rating) {
      query.rating = { $gte: Number(req.query.rating) };
    }

    // Filter by room type
    if (req.query.roomType) {
      query['rooms.type'] = req.query.roomType;
    }

    // Filter by price range
    if (req.query.priceMin || req.query.priceMax) {
      const priceFilter = {};
      if (req.query.priceMin) {
        priceFilter.$gte = Number(req.query.priceMin);
      }
      if (req.query.priceMax) {
        priceFilter.$lte = Number(req.query.priceMax);
      }
      query['rooms.pricePerNight'] = priceFilter;
    }

    const hotels = await Hotel.find(query);
    res.status(200).json({
      success: true,
      count: hotels.length,
      data: hotels
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single hotel details
// @route   GET /api/hotels/:id
// @access  Public
exports.getHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found' });
    }
    res.status(200).json({
      success: true,
      data: hotel
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new hotel
// @route   POST /api/hotels
// @access  Private/Admin
exports.createHotel = async (req, res) => {
  try {
    const hotel = await Hotel.create(req.body);
    res.status(201).json({
      success: true,
      data: hotel
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update an existing hotel
// @route   PUT /api/hotels/:id
// @access  Private/Admin
exports.updateHotel = async (req, res) => {
  try {
    let hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found' });
    }

    hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: hotel
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a hotel
// @route   DELETE /api/hotels/:id
// @access  Private/Admin
exports.deleteHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found' });
    }

    await Hotel.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Hotel deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
