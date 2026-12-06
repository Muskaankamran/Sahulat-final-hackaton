const Service = require('../models/Service');
const Category = require('../models/Category');
const ProviderProfile = require('../models/ProviderProfile');
const { uploadToImageKit, deleteFromImageKit } = require('../services/imagekitService');

// @desc    Get all active categories
// @route   GET /api/services/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all services with search, filter, and pagination
// @route   GET /api/services
// @access  Public
const getServices = async (req, res, next) => {
  try {
    const {
      search,
      category,
      area,
      minPrice,
      maxPrice,
      providerId,
      verifiedOnly,
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isActive: true };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (area) {
      query.area = { $regex: area, $options: 'i' };
    }

    if (providerId) {
      query.provider = providerId;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { area: { $regex: search, $options: 'i' } },
      ];
    }

    if (verifiedOnly === 'true') {
      const verifiedProfiles = await ProviderProfile.find({
        verificationStatus: 'verified',
      }).select('user');
      const verifiedUserIds = verifiedProfiles.map((p) => p.user);
      query.provider = { $in: verifiedUserIds };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Service.countDocuments(query);

    const services = await Service.find(query)
      .populate('provider', 'name email phone area avatarUrl')
      .populate(
        'providerProfile',
        'businessName verificationStatus ratingAverage ratingCount completedJobsCount'
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      services,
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

// @desc    Get single service by ID
// @route   GET /api/services/:id
// @access  Public
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('provider', 'name email phone area avatarUrl')
      .populate(
        'providerProfile',
        'businessName bio verificationStatus ratingAverage ratingCount completedJobsCount experienceYears availability'
      );

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    res.json({ success: true, service });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new service (Provider)
// @route   POST /api/services
// @access  Private (Provider)
const createService = async (req, res, next) => {
  try {
    const { title, description, category, price, durationMinutes, area } = req.body;

    if (!title || !description || !category || !price) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, category, and price are required.',
      });
    }

    const providerProfile = await ProviderProfile.findOne({ user: req.user._id });
    if (!providerProfile) {
      return res.status(400).json({
        success: false,
        message: 'Provider profile not found.',
      });
    }

    let imageUrl = '';
    let imageFileId = '';

    if (req.file) {
      try {
        const uploaded = await uploadToImageKit({
          buffer: req.file.buffer,
          fileName: `service_${req.user._id}_${Date.now()}`,
          folder: '/sahulat/services',
        });
        imageUrl = uploaded.url;
        imageFileId = uploaded.fileId;
      } catch (ikErr) {
        return res.status(502).json({
          success: false,
          message: `Image upload failed: ${ikErr.message}`,
        });
      }
    }

    const service = await Service.create({
      provider: req.user._id,
      providerProfile: providerProfile._id,
      title,
      description,
      category,
      price: Number(price),
      durationMinutes: Number(durationMinutes) || 60,
      area: area || req.user.area || 'Karachi',
      imageUrl,
      imageFileId,
    });

    const populated = await Service.findById(service._id)
      .populate('provider', 'name email phone area')
      .populate('providerProfile', 'businessName verificationStatus ratingAverage ratingCount');

    res.status(201).json({
      success: true,
      message: 'Service listed successfully',
      service: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update own service
// @route   PUT /api/services/:id
// @access  Private (Provider)
const updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this service',
      });
    }

    const { title, description, category, price, durationMinutes, area, isActive } = req.body;

    if (title !== undefined) service.title = title;
    if (description !== undefined) service.description = description;
    if (category !== undefined) service.category = category;
    if (price !== undefined) service.price = Number(price);
    if (durationMinutes !== undefined) service.durationMinutes = Number(durationMinutes);
    if (area !== undefined) service.area = area;
    if (isActive !== undefined) service.isActive = Boolean(isActive);

    if (req.file) {
      if (service.imageFileId) {
        await deleteFromImageKit(service.imageFileId);
      }
      const uploaded = await uploadToImageKit({
        buffer: req.file.buffer,
        fileName: `service_${req.user._id}_${Date.now()}`,
        folder: '/sahulat/services',
      });
      service.imageUrl = uploaded.url;
      service.imageFileId = uploaded.fileId;
    }

    await service.save();

    res.json({
      success: true,
      message: 'Service updated successfully',
      service,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete own service
// @route   DELETE /api/services/:id
// @access  Private (Provider/Admin)
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this service',
      });
    }

    if (service.imageFileId) {
      await deleteFromImageKit(service.imageFileId);
    }

    await service.deleteOne();

    res.json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
