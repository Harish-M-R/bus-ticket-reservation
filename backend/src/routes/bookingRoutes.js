const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Create new booking
router.post('/', protect, async (req, res) => {
  try {
    console.log('📥 Received booking request body:', JSON.stringify(req.body, null, 2));
    
    const {
      bus,
      journeyDate,
      from,
      to,
      passengers,
      contactInfo,
      boardingPoint,
      droppingPoint,
      totalAmount,
      paymentStatus,
      paymentMethod
    } = req.body;

    const bookingId = 'BUS' + Date.now() + Math.floor(Math.random() * 1000);

    const booking = new Booking({
      bookingId,
      user: req.user._id,
      bus,
      journeyDate: new Date(journeyDate),
      from,
      to,
      passengers,
      contactInfo,
      boardingPoint,
      droppingPoint,
      totalAmount,
      paymentStatus: paymentStatus || 'Completed',
      paymentMethod: paymentMethod || 'UPI',
      bookingStatus: 'Confirmed'
    });

    await booking.save();

    const busDoc = await Bus.findById(bus);
    if (busDoc) {
      busDoc.availableSeats -= passengers.length;
      await busDoc.save();
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate('user', 'name mobile email')
      .populate('bus', 'busName busNumber operator');

    console.log('✅ Booking created:', bookingId);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: populatedBooking
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
});

// Get user's bookings
router.get('/', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('bus', 'busName busNumber operator departureTime arrivalTime')
      .sort({ bookedAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ⚠️ MUST be before /:id route
// Search booking by bookingId or mobile
router.get('/search', protect, async (req, res) => {
  try {
    const { bookingId, mobile } = req.query;
    let booking;

    if (bookingId) {
      booking = await Booking.findOne({
        bookingId: bookingId.toUpperCase(),
        user: req.user._id,
        bookingStatus: 'Confirmed'
      }).populate('bus', 'busName busNumber operator departureTime arrivalTime duration');
    } else if (mobile) {
      booking = await Booking.findOne({
        'contactInfo.mobile': mobile,
        user: req.user._id,
        bookingStatus: 'Confirmed'
      }).populate('bus', 'busName busNumber operator departureTime arrivalTime duration');
    }

    if (!booking) {
      return res.status(404).json({ success: false, message: 'No active booking found' });
    }

    res.json({ success: true, booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booking by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name mobile email')
      .populate('bus', 'busName busNumber operator departureTime arrivalTime from to');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    res.json({ success: true, booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel booking
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const { cancellationReason } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    booking.bookingStatus = 'Cancelled';
    booking.cancellationReason = cancellationReason;
    booking.cancelledAt = new Date();

    await booking.save();

    const bus = await Bus.findById(booking.bus);
    if (bus) {
      bus.availableSeats += booking.passengers.length;
      await bus.save();
    }

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
