const express = require('express');
const router = express.Router();
const {
  getCategories,
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/categories', getCategories);
router.get('/', getServices);
router.get('/:id', getServiceById);
router.post('/', protect, authorize('provider'), upload.single('image'), createService);
router.put('/:id', protect, authorize('provider', 'admin'), upload.single('image'), updateService);
router.delete('/:id', protect, authorize('provider', 'admin'), deleteService);

module.exports = router;
