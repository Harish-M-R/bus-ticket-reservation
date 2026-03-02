const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');

router.get('/search', async (req, res) => {
  try {
    const { from, to, date } = req.query;

    // If no search params, return all buses
    const filter = { isActive: true };
    
    if (from) filter.from = new RegExp(from, 'i');
    if (to) filter.to = new RegExp(to, 'i');

    const buses = await Bus.find(filter).sort({ departureTime: 1 });

    res.json({
      success: true,
      count: buses.length,
      buses
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// NEW: Get all buses (for admin)
router.get('/all', async (req, res) => {
  try {
    const buses = await Bus.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: buses.length,
      buses
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    res.json({
      success: true,
      bus
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id/seats', async (req, res) => {
  try {
    const { date } = req.query;
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    const Booking = require('../models/Booking');
    const bookings = await Booking.find({
      bus: req.params.id,
      journeyDate: new Date(date),
      bookingStatus: 'Confirmed'
    });

    const bookedSeats = [];
    bookings.forEach(booking => {
      booking.passengers.forEach(passenger => {
        bookedSeats.push(passenger.seatNumber);
      });
    });

    res.json({
      success: true,
      totalSeats: bus.totalSeats,
      availableSeats: bus.availableSeats,
      bookedSeats,
      seatLayout: bus.seatLayout
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
