const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const totalBuses = await Bus.countDocuments();
    const activeBuses = await Bus.countDocuments({ isActive: true });
    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments();
    
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    
    const todayBookings = await Booking.countDocuments({
      bookedAt: { $gte: todayStart }
    });

    const revenue = await Booking.aggregate([
      { $match: { paymentStatus: 'Completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const recentBookings = await Booking.find()
      .populate('bus')
      .populate('user')
      .sort({ bookedAt: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalBuses,
        activeBuses,
        totalBookings,
        totalUsers,
        todayBookings,
        totalRevenue: revenue[0]?.total || 0
      },
      recentBookings
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/buses', protect, adminOnly, async (req, res) => {
  try {
    const bus = new Bus(req.body);
    bus.availableSeats = bus.totalSeats;
    await bus.save();

    res.status(201).json({
      success: true,
      message: 'Bus added successfully',
      bus
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/buses/:id', protect, adminOnly, async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    res.json({
      success: true,
      message: 'Bus updated successfully',
      bus
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/buses/:id', protect, adminOnly, async (req, res) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);

    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    res.json({
      success: true,
      message: 'Bus deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/bookings', protect, adminOnly, async (req, res) => {
  try {
    const { status, date } = req.query;
    const filter = {};

    if (status) filter.bookingStatus = status;
    if (date) {
      const dateObj = new Date(date);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      
      filter.journeyDate = {
        $gte: dateObj,
        $lt: nextDay
      };
    }

    const bookings = await Booking.find(filter)
      .populate('bus')
      .populate('user')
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

router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-otp').sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
