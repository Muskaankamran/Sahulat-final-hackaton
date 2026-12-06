const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    providerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProviderProfile',
    },
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
      maxlength: 1500,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [100, 'Minimum service price is PKR 100'],
    },
    durationMinutes: {
      type: Number,
      default: 60,
      min: 15,
    },
    area: {
      type: String,
      default: 'Karachi',
      index: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    imageFileId: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

serviceSchema.index({ title: 'text', description: 'text', category: 'text', area: 'text' });

module.exports = mongoose.model('Service', serviceSchema);
