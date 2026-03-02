const express = require('express');
const router = express.Router();
const axios = require('axios');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const { protect } = require('../middleware/auth');

const NIDHI_API_URL = process.env.NIDHI_API_URL;
const NIDHI_KEY_ID = process.env.NIDHI_KEY_ID;
const NIDHI_KEY_SECRET = process.env.NIDHI_KEY_SECRET;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// POST /create-order
// Handles both regular bookings AND wallet topups
router.post('/create-order', protect, async (req, res) => {
  try {
    console.log('📥 CREATE ORDER REQUEST:', JSON.stringify(req.body, null, 2));
    
    const { isWalletTopup, topupAmount } = req.body;

    let bookingId, totalAmount, booking;

    if (isWalletTopup) {
      console.log('💰 WALLET TOPUP FLOW - Amount:', topupAmount);
      // Wallet topup flow - create a special booking
      bookingId = 'TOPUP' + Date.now();
      totalAmount = topupAmount;

      booking = new Booking({
        bookingId,
        user: req.user._id,
        bus: null, // No bus for topup
        journeyDate: new Date(),
        from: 'Wallet',
        to: 'Topup',
        passengers: [{ name: 'Wallet Recharge', age: 0, gender: 'Other', seatNumber: 'N/A' }],
        contactInfo: { mobile: req.user.mobile || '0000000000' },
        boardingPoint: { location: 'N/A', time: 'N/A' },
        droppingPoint: { location: 'N/A', time: 'N/A' },
        totalAmount,
        paymentStatus: 'Pending',
        paymentMethod: 'Wallet',
        bookingStatus: 'Confirmed',
      });
      
      console.log('📝 Created topup booking object');
    } else {
      // Regular booking flow
      const {
        bus,
        journeyDate,
        from,
        to,
        passengers,
        contactInfo,
        boardingPoint,
        droppingPoint,
        totalAmount: amount,
      } = req.body;

      bookingId = 'BUS' + Date.now() + Math.floor(Math.random() * 1000);
      totalAmount = amount;

      booking = new Booking({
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
        paymentStatus: 'Pending',
        paymentMethod: 'Wallet',
        bookingStatus: 'Confirmed',
      });
    }

    await booking.save();
    console.log('✅ Booking saved to DB:', bookingId);

    // Create NIDHI order
    const returnUrl = FRONTEND_URL + '?payment_callback=true&bookingId=' + booking._id;
    
    console.log('🔗 NIDHI Return URL:', returnUrl);
    console.log('💳 Calling NIDHI API...');

    const nidhiResponse = await axios.post(
      NIDHI_API_URL + '/api/v1/orders',
      {
        amount: totalAmount,
        currency: 'INR',
        receipt: bookingId,
        notes: {
          bookingId: booking._id.toString(),
          isWalletTopup: isWalletTopup || false,
        },
        return_url: returnUrl,
      },
      {
        auth: { username: NIDHI_KEY_ID, password: NIDHI_KEY_SECRET },
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000,
      }
    );

    const nidhiOrder = nidhiResponse.data;
    console.log('🏦 NIDHI order created successfully:', nidhiOrder.id);
    console.log('🔗 Checkout URL:', nidhiOrder.checkout_url);

    booking.nidhiOrderId = nidhiOrder.id;
    await booking.save();

    console.log('✅ Response being sent to frontend');
    res.json({
      success: true,
      bookingId: booking._id,
      nidhiOrderId: nidhiOrder.id,
      checkoutUrl: nidhiOrder.checkout_url,
    });
  } catch (error) {
    console.error('❌ ERROR in create-order:', error.message);
    console.error('❌ Full error:', error.response?.data || error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment order',
      error: error.response?.data?.error || error.message,
    });
  }
});

// POST /verify
router.post('/verify', protect, async (req, res) => {
  try {
    const { bookingId, paymentId, orderId, status } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate('bus', 'busName busNumber operator departureTime arrivalTime from to');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const nidhiOrderId = orderId || booking.nidhiOrderId;
    let nidhiStatus = status;

    if (nidhiOrderId) {
      try {
        const statusRes = await axios.get(
          NIDHI_API_URL + '/api/v1/orders/' + nidhiOrderId,
          {
            auth: { username: NIDHI_KEY_ID, password: NIDHI_KEY_SECRET },
            timeout: 10000,
          }
        );
        nidhiStatus = statusRes.data.status;
        console.log('🔍 NIDHI order status:', nidhiStatus);
      } catch (err) {
        console.warn('Could not fetch NIDHI order status, using callback status:', status);
      }
    }

    if (nidhiStatus === 'paid' || nidhiStatus === 'success' || status === 'success') {
      booking.paymentStatus = 'Completed';
      booking.nidhiPaymentId = paymentId || null;
      booking.bookingStatus = 'Confirmed';
      await booking.save();

      // Check if this is a wallet topup
      const isWalletTopup = booking.from === 'Wallet' && booking.to === 'Topup';

      if (isWalletTopup) {
        // Credit wallet
        const { creditWallet } = require('./walletRoutes');
        await creditWallet(booking.user, booking.totalAmount, booking.bookingId);
        console.log('✅ Wallet credited:', booking.totalAmount);
      } else {
        // Update bus seats
        const busDoc = await Bus.findById(booking.bus);
        if (busDoc) {
          busDoc.availableSeats -= booking.passengers.length;
          await busDoc.save();
        }
      }

      console.log('✅ Booking confirmed:', booking.bookingId);

      res.json({
        success: true,
        message: isWalletTopup ? 'Wallet credited successfully' : 'Payment verified, booking confirmed',
        booking: {
          bookingId: booking.bookingId,
          _id: booking._id,
          journeyDate: booking.journeyDate,
          from: booking.from,
          to: booking.to,
          passengers: booking.passengers,
          totalAmount: booking.totalAmount,
          paymentStatus: booking.paymentStatus,
          bookingStatus: booking.bookingStatus,
          nidhiPaymentId: booking.nidhiPaymentId,
          nidhiOrderId: booking.nidhiOrderId,
          bus: booking.bus,
        },
      });
    } else {
      booking.paymentStatus = 'Failed';
      booking.bookingStatus = 'Cancelled';
      booking.cancellationReason = 'Payment not completed';
      booking.cancelledAt = new Date();
      await booking.save();

      console.log('❌ Payment failed, booking cancelled:', booking.bookingId);

      res.json({
        success: false,
        message: 'Payment was not completed. Booking cancelled.',
      });
    }
  } catch (error) {
    console.error('Payment verification error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: error.message,
    });
  }
});

// GET /status/:bookingId
router.get('/status/:bookingId', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({
      success: true,
      paymentStatus: booking.paymentStatus,
      bookingStatus: booking.bookingStatus,
      nidhiOrderId: booking.nidhiOrderId,
      nidhiPaymentId: booking.nidhiPaymentId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
