const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    docType: {
      type: String,
      enum: ['CNIC_FRONT', 'CNIC_BACK', 'CERTIFICATE', 'LICENSE', 'OTHER'],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    fileId: { type: String, required: true },
    mimeType: { type: String, default: '' },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const availabilitySlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    isAvailable: { type: Boolean, default: true },
    startTime: { type: String, default: '09:00' },
    endTime: { type: String, default: '18:00' },
  },
  { _id: false }
);

const providerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    businessName: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    categories: [
      {
        type: String,
        trim: true,
      },
    ],
    experienceYears: {
      type: Number,
      min: 0,
      max: 60,
      default: 1,
    },
    serviceAreas: [
      {
        type: String,
        trim: true,
      },
    ],
    verificationStatus: {
      type: String,
      enum: ['unsubmitted', 'pending', 'verified', 'rejected'],
      default: 'unsubmitted',
      index: true,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    verifiedAt: {
      type: Date,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    documents: [documentSchema],
    availability: {
      type: [availabilitySlotSchema],
      default: [
        { day: 'Monday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { day: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { day: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { day: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { day: 'Friday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { day: 'Saturday', isAvailable: true, startTime: '10:00', endTime: '16:00' },
        { day: 'Sunday', isAvailable: false, startTime: '10:00', endTime: '14:00' },
      ],
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
    completedJobsCount: {
      type: Number,
      default: 0,
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProviderProfile', providerProfileSchema);
