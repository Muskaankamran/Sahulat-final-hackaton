const express = require('express');
const router = express.Router();
const {
  getImageKitAuth,
  getMyProviderProfile,
  updateProviderProfile,
  uploadVerificationDocument,
  deleteVerificationDocument,
  submitVerificationApplication,
  getVerifiedProviders,
  getProviderPublicDetails,
} = require('../controllers/providerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/verified', getVerifiedProviders);
router.get('/imagekit-auth', protect, authorize('provider', 'admin'), getImageKitAuth);
router.get('/me', protect, authorize('provider'), getMyProviderProfile);
router.put('/me', protect, authorize('provider'), updateProviderProfile);
router.post(
  '/documents',
  protect,
  authorize('provider'),
  upload.single('document'),
  uploadVerificationDocument
);
router.delete('/documents/:docId', protect, authorize('provider'), deleteVerificationDocument);
router.post('/submit-verification', protect, authorize('provider'), submitVerificationApplication);
router.get('/:userId', getProviderPublicDetails);

module.exports = router;
