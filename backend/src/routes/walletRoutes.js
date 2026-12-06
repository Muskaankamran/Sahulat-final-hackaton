const express = require('express');
const router = express.Router();
const { getWalletDetails, topUpWallet, payForBooking } = require('../controllers/walletController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getWalletDetails);
router.post('/topup', protect, topUpWallet);
router.post('/pay-booking', protect, authorize('customer'), payForBooking);

module.exports = router;
