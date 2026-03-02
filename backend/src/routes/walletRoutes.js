const express = require('express');
const router = express.Router();
const Wallet = require('../models/Wallet');
const { protect } = require('../middleware/auth');

// Get or create wallet
const getOrCreateWallet = async (userId) => {
  let wallet = await Wallet.findOne({ user: userId });
  if (!wallet) {
    wallet = await Wallet.create({ user: userId, balance: 0, transactions: [] });
  }
  return wallet;
};

// GET /api/wallet - Get wallet balance and transactions
router.get('/', protect, async (req, res) => {
  try {
    const wallet = await getOrCreateWallet(req.user._id);
    res.json({
      success: true,
      balance: wallet.balance,
      transactions: wallet.transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/wallet/pay - Pay for booking using wallet (deduct from wallet)
router.post('/pay', protect, async (req, res) => {
  try {
    const { bookingId } = req.body;

    const Booking = require('../models/Booking');
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const wallet = await getOrCreateWallet(req.user._id);

    if (wallet.balance < booking.totalAmount) {
      return res.status(400).json({ success: false, message: 'Insufficient wallet balance' });
    }

    // Deduct from wallet
    wallet.balance -= booking.totalAmount;
    wallet.transactions.push({
      type: 'debit',
      amount: booking.totalAmount,
      description: `Ticket: ${booking.from} → ${booking.to}`,
      reference: booking.bookingId,
      status: 'completed'
    });
    await wallet.save();

    // Update booking
    booking.paymentStatus = 'Completed';
    booking.paymentMethod = 'Wallet';
    booking.bookingStatus = 'Confirmed';
    await booking.save();

    res.json({ success: true, message: 'Payment successful', booking });
  } catch (error) {
    console.error('Wallet payment error:', error);
    res.status(500).json({ success: false, message: 'Payment failed' });
  }
});

// POST /api/wallet/credit - Credit wallet after successful NIDHI payment (called by payment verify)
const creditWallet = async (userId, amount, reference) => {
  const wallet = await getOrCreateWallet(userId);
  wallet.balance += amount;
  wallet.transactions.push({
    type: 'credit',
    amount,
    description: 'Wallet topup',
    reference,
    status: 'completed'
  });
  await wallet.save();
  return wallet;
};

module.exports = router;
module.exports.getOrCreateWallet = getOrCreateWallet;
module.exports.creditWallet = creditWallet;
