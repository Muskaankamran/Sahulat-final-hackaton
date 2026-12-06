const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getVerificationApplications,
  reviewVerificationApplication,
  getAllUsers,
  toggleUserStatus,
  getAllBookings,
  createCategory,
  deleteCategory,
  exportBookingsCSV,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/verifications', getVerificationApplications);
router.patch('/verifications/:profileId', reviewVerificationApplication);
router.get('/users', getAllUsers);
router.patch('/users/:userId/toggle-status', toggleUserStatus);
router.get('/bookings', getAllBookings);
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/export/bookings-csv', exportBookingsCSV);

module.exports = router;
