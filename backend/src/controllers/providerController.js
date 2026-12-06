const ProviderProfile = require('../models/ProviderProfile');
const User = require('../models/User');
const Review = require('../models/Review');
const { uploadToImageKit, deleteFromImageKit, getAuthParams } = require('../services/imagekitService');
const { createNotification } = require('../services/notificationService');

// @desc    Get ImageKit client auth params (no private key exposed)
// @route   GET /api/providers/imagekit-auth
// @access  Private (Provider/Admin)
const getImageKitAuth = async (req, res, next) => {
  try {
    const authParams = getAuthParams();
    res.json({ success: true, ...authParams });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in provider's profile
// @route   GET /api/providers/me
// @access  Private (Provider)
const getMyProviderProfile = async (req, res, next) => {
  try {
    let profile = await ProviderProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email phone area address avatarUrl'
    );

    if (!profile) {
      profile = await ProviderProfile.create({
        user: req.user._id,
        businessName: `${req.user.name} Services`,
      });
    }

    res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

// @desc    Update provider profile details & availability
// @route   PUT /api/providers/me
// @access  Private (Provider)
const updateProviderProfile = async (req, res, next) => {
  try {
    const { businessName, bio, categories, experienceYears, serviceAreas, availability } = req.body;

    let profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = new ProviderProfile({ user: req.user._id });
    }

    if (businessName !== undefined) profile.businessName = businessName;
    if (bio !== undefined) profile.bio = bio;
    if (Array.isArray(categories)) profile.categories = categories;
    if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
    if (Array.isArray(serviceAreas)) profile.serviceAreas = serviceAreas;
    if (Array.isArray(availability)) profile.availability = availability;

    await profile.save();

    res.json({
      success: true,
      message: 'Provider profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload verification document via Multer -> ImageKit
// @route   POST /api/providers/documents
// @access  Private (Provider)
const uploadVerificationDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please attach a valid document file (JPEG, PNG, WEBP, or PDF).',
      });
    }

    const { docType = 'CNIC_FRONT', title } = req.body;
    const validTypes = ['CNIC_FRONT', 'CNIC_BACK', 'CERTIFICATE', 'LICENSE', 'OTHER'];
    if (!validTypes.includes(docType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document type.',
      });
    }

    let uploaded;
    try {
      uploaded = await uploadToImageKit({
        buffer: req.file.buffer,
        fileName: `provider_${req.user._id}_${docType}_${Date.now()}`,
        folder: `/sahulat/verifications/${req.user._id}`,
      });
    } catch (ikError) {
      return res.status(502).json({
        success: false,
        message: `ImageKit upload failed: ${ikError.message}. Verify your ImageKit API credentials in backend/.env`,
      });
    }

    let profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = new ProviderProfile({ user: req.user._id });
    }

    profile.documents.push({
      docType,
      title: title || docType.replace('_', ' '),
      url: uploaded.url,
      fileId: uploaded.fileId,
      mimeType: req.file.mimetype,
    });

    await profile.save();

    res.status(201).json({
      success: true,
      message: 'Document uploaded to ImageKit successfully.',
      documents: profile.documents,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a verification document
// @route   DELETE /api/providers/documents/:docId
// @access  Private (Provider)
const deleteVerificationDocument = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found' });
    }

    const doc = profile.documents.id(req.params.docId);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    await deleteFromImageKit(doc.fileId);
    doc.deleteOne();
    await profile.save();

    res.json({
      success: true,
      message: 'Document removed',
      documents: profile.documents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit verification application to Admin
// @route   POST /api/providers/submit-verification
// @access  Private (Provider)
const submitVerificationApplication = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found' });
    }

    if (!profile.categories || profile.categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one service category before submitting.',
      });
    }

    if (!profile.documents || profile.documents.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one verification document (e.g., CNIC or Trade Certificate).',
      });
    }

    profile.verificationStatus = 'pending';
    profile.rejectionReason = '';
    await profile.save();

    // Notify all admins
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    for (const admin of admins) {
      await createNotification({
        recipient: admin._id,
        type: 'VERIFICATION_UPDATE',
        title: 'New Provider Verification Request',
        message: `${req.user.name} (${profile.businessName}) submitted documents for verification.`,
        link: '/admin/verifications',
        metadata: { providerProfileId: profile._id },
      });
    }

    res.json({
      success: true,
      message: 'Verification application submitted! An admin will review your documents shortly.',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all verified providers (Public)
// @route   GET /api/providers/verified
// @access  Public
const getVerifiedProviders = async (req, res, next) => {
  try {
    const { category, area, search } = req.query;
    const query = { verificationStatus: 'verified' };

    if (category) {
      query.categories = category;
    }
    if (area) {
      query.serviceAreas = { $regex: area, $options: 'i' };
    }

    let profiles = await ProviderProfile.find(query)
      .populate('user', 'name email phone area avatarUrl isActive')
      .sort({ ratingAverage: -1, completedJobsCount: -1 });

    profiles = profiles.filter((p) => p.user && p.user.isActive);

    if (search) {
      const q = search.toLowerCase();
      profiles = profiles.filter(
        (p) =>
          p.user.name.toLowerCase().includes(q) ||
          (p.businessName && p.businessName.toLowerCase().includes(q)) ||
          (p.bio && p.bio.toLowerCase().includes(q))
      );
    }

    res.json({ success: true, providers: profiles });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single provider public details + reviews
// @route   GET /api/providers/:userId
// @access  Public
const getProviderPublicDetails = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findOne({ user: req.params.userId }).populate(
      'user',
      'name email phone area avatarUrl createdAt'
    );

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    const reviews = await Review.find({ provider: req.params.userId })
      .populate('customer', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .limit(20);

    // Strip private document fileIds from public response
    const safeProfile = profile.toObject();
    delete safeProfile.documents;

    res.json({
      success: true,
      provider: safeProfile,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getImageKitAuth,
  getMyProviderProfile,
  updateProviderProfile,
  uploadVerificationDocument,
  deleteVerificationDocument,
  submitVerificationApplication,
  getVerifiedProviders,
  getProviderPublicDetails,
};
