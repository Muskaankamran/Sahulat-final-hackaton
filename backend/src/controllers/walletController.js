const crypto = require('crypto');
const Wallet = require('../models/Wallet');
const Transaction = require('../models/Transaction');
const Booking = require('../models/Booking');
const ProviderProfile = require('../models/ProviderProfile');
const { createNotification } = require('../services/notificationService');

const generateReceiptNumber = () => {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `RCP-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}-${rand}`;
};

// @desc    Get user wallet balance and transactions
// @route   GET /api/wallet
// @access  Private
const getWalletDetails = async (req, res, next) => {
  try {
    let wallet = await Wallet.findOne({ user: req.user._id });
    if (!wallet) {
      wallet = await Wallet.create({ user: req.user._id, balance: 0 });
    }

    const transactions = await Transaction.find({ user: req.user._id })
      .populate('booking', 'trackingNumber serviceSnapshot')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      wallet,
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add simulated funds to wallet (with idempotency protection)
// @route   POST /api/wallet/topup
// @access  Private
const topUpWallet = async (req, res, next) => {
  try {
    const { amount, idempotencyKey } = req.body;
    const numericAmount = Number(amount);

    if (!idempotencyKey) {
      return res.status(400).json({
        success: false,
        message: 'Idempotency key is required to prevent duplicate transactions.',
      });
    }

    if (!numericAmount || numericAmount < 100 || numericAmount > 100000) {
      return res.status(400).json({
        success: false,
        message: 'Top-up amount must be between PKR 100 and PKR 100,000.',
      });
    }

    // Check idempotency
    const existingTx = await Transaction.findOne({ idempotencyKey });
    if (existingTx) {
      const wallet = await Wallet.findOne({ user: req.user._id });
      return res.json({
        success: true,
        duplicate: true,
        message: 'Transaction already processed.',
        wallet,
        transaction: existingTx,
      });
    }

    const wallet = await Wallet.findOneAndUpdate(
      { user: req.user._id },
      { $inc: { balance: numericAmount } },
      { new: true, upsert: true }
    );

    const transaction = await Transaction.create({
      receiptNumber: generateReceiptNumber(),
      idempotencyKey,
      user: req.user._id,
      type: 'TOPUP',
      amount: numericAmount,
      status: 'SUCCESS',
      description: 'Simulated Wallet Top-up',
      balanceAfter: wallet.balance,
    });

    res.status(201).json({
      success: true,
      message: `PKR ${numericAmount.toLocaleString()} added to your wallet.`,
      wallet,
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Pay for a booking from customer wallet (Atomic deduction + Provider credit)
// @route   POST /api/wallet/pay-booking
// @access  Private (Customer)
const payForBooking = async (req, res, next) => {
  try {
    const { bookingId, idempotencyKey } = req.body;

    if (!bookingId || !idempotencyKey) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID and idempotency key are required.',
      });
    }

    // Check idempotency first
    const existingTx = await Transaction.findOne({ idempotencyKey });
    if (existingTx) {
      const wallet = await Wallet.findOne({ user: req.user._id });
      return res.json({
        success: true,
        duplicate: true,
        message: 'Payment already processed.',
        wallet,
        transaction: existingTx,
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only pay for your own bookings.',
      });
    }

    if (booking.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot pay for a cancelled booking.',
      });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(409).json({
        success: false,
        message: 'This booking has already been paid.',
      });
    }

    // Never trust frontend amount — strictly use server-stored booking.price
    const chargeAmount = booking.price;

    // Atomic conditional deduction prevents negative balance / race conditions
    const updatedCustomerWallet = await Wallet.findOneAndUpdate(
      { user: req.user._id, balance: { $gte: chargeAmount } },
      { $inc: { balance: -chargeAmount } },
      { new: true }
    );

    if (!updatedCustomerWallet) {
      return res.status(400).json({
        success: false,
        message: `Insufficient wallet balance. Required: PKR ${chargeAmount.toLocaleString()}. Please top up your wallet.`,
      });
    }

    // Credit provider wallet (90% after 10% platform fee, or 100% for hackathon clarity - let's credit 100% and log clearly)
    const updatedProviderWallet = await Wallet.findOneAndUpdate(
      { user: booking.provider },
      { $inc: { balance: chargeAmount } },
      { new: true, upsert: true }
    );

    await ProviderProfile.findOneAndUpdate(
      { user: booking.provider },
      { $inc: { totalEarnings: chargeAmount } }
    );

    booking.paymentStatus = 'paid';
    booking.statusHistory.push({
      status: booking.status,
      note: `Payment of PKR ${chargeAmount.toLocaleString()} completed via Sahulat Wallet`,
      updatedBy: req.user._id,
      role: 'customer',
      timestamp: new Date(),
    });
    await booking.save();

    const customerTx = await Transaction.create({
      receiptNumber: generateReceiptNumber(),
      idempotencyKey,
      user: req.user._id,
      counterparty: booking.provider,
      booking: booking._id,
      type: 'BOOKING_PAYMENT',
      amount: chargeAmount,
      status: 'SUCCESS',
      description: `Payment for ${booking.serviceSnapshot.title} (${booking.trackingNumber})`,
      balanceAfter: updatedCustomerWallet.balance,
    });

    await Transaction.create({
      receiptNumber: generateReceiptNumber(),
      idempotencyKey: `${idempotencyKey}_provider`,
      user: booking.provider,
      counterparty: req.user._id,
      booking: booking._id,
      type: 'PROVIDER_EARNING',
      amount: chargeAmount,
      status: 'SUCCESS',
      description: `Earnings from ${booking.serviceSnapshot.title} (${booking.trackingNumber})`,
      balanceAfter: updatedProviderWallet.balance,
    });

    await createNotification({
      recipient: booking.provider,
      type: 'PAYMENT_SUCCESS',
      title: `Payment Received (${booking.trackingNumber})`,
      message: `PKR ${chargeAmount.toLocaleString()} credited to your wallet for "${booking.serviceSnapshot.title}".`,
      link: '/provider/bookings',
      metadata: { bookingId: booking._id, amount: chargeAmount },
    });

    res.status(201).json({
      success: true,
      message: 'Payment successful!',
      wallet: updatedCustomerWallet,
      transaction: customerTx,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWalletDetails,
  topUpWallet,
  payForBooking,
};
