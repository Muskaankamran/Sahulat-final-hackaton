const User = require('../models/User');
const ProviderProfile = require('../models/ProviderProfile');
const Booking = require('../models/Booking');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const { createNotification } = require('../services/notificationService');

// @desc    Get Admin Dashboard Analytics from live MongoDB data
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalCustomers,
      totalProviders,
      verifiedProviders,
      pendingApplications,
      totalBookings,
      bookingsByStatusAgg,
      bookingsByCategoryAgg,
      bookingsByAreaAgg,
      revenueAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      ProviderProfile.countDocuments({ verificationStatus: 'verified' }),
      ProviderProfile.countDocuments({ verificationStatus: 'pending' }),
      Booking.countDocuments(),
      Booking.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Booking.aggregate([
        {
          $group: {
            _id: '$serviceSnapshot.category',
            count: { $sum: 1 },
            revenue: { $sum: '$price' },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Booking.aggregate([
        {
          $group: {
            _id: '$area',
            count: { $sum: 1 },
            revenue: { $sum: '$price' },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Booking.aggregate([
        { $match: { paymentStatus: 'paid' } },
        {
          $group: {
            _id: null,
            totalPaidVolume: { $sum: '$price' },
            paidCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const totalSimulatedRevenue = revenueAgg[0]?.totalPaidVolume || 0;
    const paidBookingsCount = revenueAgg[0]?.paidCount || 0;

    res.json({
      success: true,
      stats: {
        totalCustomers,
        totalProviders,
        verifiedProviders,
        pendingApplications,
        totalBookings,
        totalSimulatedRevenue,
        paidBookingsCount,
        bookingsByStatus: bookingsByStatusAgg.map((item) => ({
          status: item._id,
          count: item.count,
        })),
        bookingsByCategory: bookingsByCategoryAgg.map((item) => ({
          category: item._id || 'Uncategorized',
          count: item.count,
          revenue: item.revenue,
        })),
        bookingsByArea: bookingsByAreaAgg.map((item) => ({
          area: item._id || 'Unknown',
          count: item.count,
          revenue: item.revenue,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all provider verification applications
// @route   GET /api/admin/verifications
// @access  Private (Admin)
const getVerificationApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status && status !== 'All') {
      query.verificationStatus = status;
    }

    const applications = await ProviderProfile.find(query)
      .populate('user', 'name email phone area address createdAt isActive')
      .sort({ updatedAt: -1 });

    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or Reject provider application
// @route   PATCH /api/admin/verifications/:profileId
// @access  Private (Admin)
const reviewVerificationApplication = async (req, res, next) => {
  try {
    const { action, rejectionReason } = req.body;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Action must be either "approve" or "reject".',
      });
    }

    const profile = await ProviderProfile.findById(req.params.profileId).populate(
      'user',
      'name email'
    );

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found' });
    }

    if (action === 'approve') {
      profile.verificationStatus = 'verified';
      profile.rejectionReason = '';
      profile.verifiedAt = new Date();
      profile.verifiedBy = req.user._id;
    } else {
      profile.verificationStatus = 'rejected';
      profile.rejectionReason =
        rejectionReason || 'Uploaded documents did not meet verification requirements.';
    }

    await profile.save();

    await createNotification({
      recipient: profile.user._id,
      type: 'VERIFICATION_UPDATE',
      title:
        action === 'approve'
          ? 'Congratulations! You are Verified'
          : 'Verification Application Update',
      message:
        action === 'approve'
          ? 'Your Sahulat provider profile is now verified. You can accept customer bookings!'
          : `Your verification application was rejected: ${profile.rejectionReason}`,
      link: '/provider/verification',
      metadata: { status: profile.verificationStatus },
    });

    res.json({
      success: true,
      message: `Provider application ${action === 'approve' ? 'approved' : 'rejected'}.`,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search, role filter & pagination
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 15 } = req.query;
    const query = {};

    if (role && role !== 'All') {
      query.role = role;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { area: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      success: true,
      users,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status
// @route   PATCH /api/admin/users/:userId/toggle-status
// @access  Private (Admin)
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account.',
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings for Admin with filters & pagination
// @route   GET /api/admin/bookings
// @access  Private (Admin)
const getAllBookings = async (req, res, next) => {
  try {
    const { status, category, search, page = 1, limit = 15 } = req.query;
    const query = {};

    if (status && status !== 'All') query.status = status;
    if (category && category !== 'All') query['serviceSnapshot.category'] = category;
    if (search) {
      query.$or = [
        { trackingNumber: { $regex: search, $options: 'i' } },
        { area: { $regex: search, $options: 'i' } },
        { 'serviceSnapshot.title': { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('customer', 'name email phone')
      .populate('provider', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      success: true,
      bookings,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Manage categories (Create / Toggle / Delete)
// @route   POST /api/admin/categories
// @access  Private (Admin)
const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-');

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description || '',
      icon: icon || 'Wrench',
    });

    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, message: 'Category removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Export bookings CSV for Admin reporting
// @route   GET /api/admin/export/bookings-csv
// @access  Private (Admin)
const exportBookingsCSV = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('customer', 'name email')
      .populate('provider', 'name email')
      .sort({ createdAt: -1 });

    const headers = [
      'TrackingNumber',
      'Service',
      'Category',
      'Customer',
      'Provider',
      'Area',
      'ScheduledDate',
      'ScheduledTime',
      'Price_PKR',
      'PaymentStatus',
      'BookingStatus',
      'CreatedAt',
    ];

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = bookings.map((b) =>
      [
        b.trackingNumber,
        b.serviceSnapshot?.title,
        b.serviceSnapshot?.category,
        b.customer?.name,
        b.provider?.name,
        b.area,
        b.scheduledDate,
        b.scheduledTime,
        b.price,
        b.paymentStatus,
        b.status,
        b.createdAt.toISOString(),
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvContent = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="sahulat-bookings-report.csv"');
    res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getVerificationApplications,
  reviewVerificationApplication,
  getAllUsers,
  toggleUserStatus,
  getAllBookings,
  createCategory,
  deleteCategory,
  exportBookingsCSV,
};
