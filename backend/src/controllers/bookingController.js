const Booking = require('../models/Booking');
const Service = require('../models/Service');
const ProviderProfile = require('../models/ProviderProfile');
const Review = require('../models/Review');
const { generateTrackingNumber } = require('../services/trackingService');
const { createNotification } = require('../services/notificationService');

const ALLOWED_TRANSITIONS = {
  Requested: ['Accepted', 'Cancelled'],
  Accepted: ['On the way', 'Cancelled'],
  'On the way': ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
  Completed: [],
  Cancelled: [],
};

// @desc    Create a new booking (Customer)
// @route   POST /api/bookings
// @access  Private (Customer)
const createBooking = async (req, res, next) => {
  try {
    const { serviceId, scheduledDate, scheduledTime, address, area, notes } = req.body;

    if (!serviceId || !scheduledDate || !scheduledTime || !address || !area) {
      return res.status(400).json({
        success: false,
        message: 'Service, date, time, address, and area are required.',
      });
    }

    const service = await Service.findById(serviceId).populate('provider', 'name email');
    if (!service || !service.isActive) {
      return res.status(404).json({ success: false, message: 'Service not found or inactive.' });
    }

    if (service.provider._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot book your own service.',
      });
    }

    // Verify provider is verified
    const providerProfile = await ProviderProfile.findOne({ user: service.provider._id });
    if (!providerProfile || providerProfile.verificationStatus !== 'verified') {
      return res.status(400).json({
        success: false,
        message: 'This provider is not yet verified to accept bookings.',
      });
    }

    const trackingNumber = await generateTrackingNumber();

    const booking = await Booking.create({
      trackingNumber,
      customer: req.user._id,
      provider: service.provider._id,
      service: service._id,
      serviceSnapshot: {
        title: service.title,
        category: service.category,
        description: service.description,
        durationMinutes: service.durationMinutes,
      },
      scheduledDate,
      scheduledTime,
      address,
      area,
      notes: notes || '',
      price: service.price, // Server-enforced price
      status: 'Requested',
      statusHistory: [
        {
          status: 'Requested',
          note: 'Booking created by customer',
          updatedBy: req.user._id,
          role: 'customer',
          timestamp: new Date(),
        },
      ],
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('customer', 'name email phone area')
      .populate('provider', 'name email phone area')
      .populate('service', 'title category price durationMinutes');

    await createNotification({
      recipient: service.provider._id,
      type: 'BOOKING_CREATED',
      title: `New Job Request (${trackingNumber})`,
      message: `${req.user.name} booked "${service.title}" for ${scheduledDate} at ${scheduledTime}.`,
      link: '/provider/bookings',
      metadata: { bookingId: booking._id, trackingNumber },
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings for logged-in user (customer or provider)
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'provider') {
      query.provider = req.user._id;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('customer', 'name email phone area address')
      .populate('provider', 'name email phone area')
      .populate('service', 'title category price durationMinutes imageUrl')
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking by ID (with ownership verification)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email phone area address')
      .populate('provider', 'name email phone area')
      .populate('service', 'title category price durationMinutes');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isOwner =
      booking.customer._id.toString() === req.user._id.toString() ||
      booking.provider._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking',
      });
    }

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Public booking tracking by tracking number
// @route   GET /api/bookings/track/:trackingNumber
// @access  Public
const trackBookingPublic = async (req, res, next) => {
  try {
    const trackingNumber = req.params.trackingNumber.trim().toUpperCase();
    const booking = await Booking.findOne({ trackingNumber })
      .populate('provider', 'name area')
      .select(
        'trackingNumber serviceSnapshot scheduledDate scheduledTime area price paymentStatus status statusHistory createdAt updatedAt provider'
      );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `No booking found with tracking number ${trackingNumber}`,
      });
    }

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status with strict lifecycle & ownership validation
// @route   PATCH /api/bookings/:id/status
// @access  Private
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('provider', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isCustomer = booking.customer._id.toString() === req.user._id.toString();
    const isProvider = booking.provider._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isProvider && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this booking.',
      });
    }

    // Validate transition
    const validNextStatuses = ALLOWED_TRANSITIONS[booking.status] || [];
    if (!validNextStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${booking.status}" to "${status}".`,
      });
    }

    // Role-specific permissions on transitions
    if (isCustomer && !isAdmin) {
      if (status !== 'Cancelled' || !['Requested', 'Accepted'].includes(booking.status)) {
        return res.status(403).json({
          success: false,
          message: 'Customers can only cancel bookings that are Requested or Accepted.',
        });
      }
    }

    if (isProvider && !isAdmin) {
      const providerProfile = await ProviderProfile.findOne({ user: req.user._id });
      if (!providerProfile || providerProfile.verificationStatus !== 'verified') {
        return res.status(403).json({
          success: false,
          message: 'Only verified providers can accept or update bookings.',
        });
      }
    }

    booking.status = status;
    booking.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`,
      updatedBy: req.user._id,
      role: req.user.role,
      timestamp: new Date(),
    });

    await booking.save();

    if (status === 'Completed') {
      await ProviderProfile.findOneAndUpdate(
        { user: booking.provider._id },
        { $inc: { completedJobsCount: 1 } }
      );
    }

    const updatedBooking = await Booking.findById(booking._id)
      .populate('customer', 'name email phone area address')
      .populate('provider', 'name email phone area')
      .populate('service', 'title category price durationMinutes');

    // Send persistent notification to counterparty
    const notifyTarget = isCustomer ? booking.provider._id : booking.customer._id;
    const notifyLink = isCustomer ? '/provider/bookings' : '/customer/bookings';

    await createNotification({
      recipient: notifyTarget,
      type: 'BOOKING_STATUS',
      title: `Booking ${booking.trackingNumber} is ${status}`,
      message: `Your booking for "${booking.serviceSnapshot.title}" was updated to ${status}.`,
      link: notifyLink,
      metadata: { bookingId: booking._id, trackingNumber: booking.trackingNumber, status },
    });

    res.json({
      success: true,
      message: `Booking status updated to ${status}`,
      booking: updatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit customer review after booking is Completed
// @route   POST /api/bookings/:id/review
// @access  Private (Customer)
const createBookingReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5.',
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the customer who made this booking can leave a review.',
      });
    }

    if (booking.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only review completed bookings.',
      });
    }

    if (booking.isReviewed) {
      return res.status(409).json({
        success: false,
        message: 'You have already reviewed this booking.',
      });
    }

    const review = await Review.create({
      booking: booking._id,
      customer: req.user._id,
      provider: booking.provider,
      rating: numericRating,
      comment: comment || '',
    });

    booking.isReviewed = true;
    await booking.save();

    // Recalculate provider average rating
    const stats = await Review.aggregate([
      { $match: { provider: booking.provider } },
      {
        $group: {
          _id: '$provider',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await ProviderProfile.findOneAndUpdate(
        { user: booking.provider },
        {
          ratingAverage: Number(stats[0].avgRating.toFixed(1)),
          ratingCount: stats[0].count,
        }
      );
    }

    await createNotification({
      recipient: booking.provider,
      type: 'NEW_REVIEW',
      title: `New ${numericRating}-Star Review!`,
      message: `${req.user.name} left a ${numericRating}-star review for booking ${booking.trackingNumber}.`,
      link: '/provider/dashboard',
      metadata: { bookingId: booking._id, rating: numericRating },
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  trackBookingPublic,
  updateBookingStatus,
  createBookingReview,
};
