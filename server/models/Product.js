const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    currency: {
      type: String,
      default: 'TZS',
    },
    // Stored file path (relative to uploads dir)
    fileUrl: {
      type: String,
      required: [true, 'Product file is required'],
    },
    fileName: {
      type: String,
    },
    fileSize: {
      type: Number, // in bytes
    },
    fileType: {
      type: String, // e.g. 'application/pdf'
    },
    // Thumbnail / cover image
    coverImage: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      enum: ['ebook', 'course', 'template', 'software', 'music', 'video', 'other'],
      default: 'other',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Unique slug for shareable links
    slug: {
      type: String,
      unique: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    totalSales: {
      type: Number,
      default: 0,
    },
    totalRevenue: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Generate unique slug before saving ───────────────────────────────────────
productSchema.pre('save', function (next) {
  if (!this.slug) {
    // Create slug from title + short uuid
    const titleSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 40);
    this.slug = `${titleSlug}-${uuidv4().substring(0, 8)}`;
  }
  next();
});

// ─── Index for fast lookups ────────────────────────────────────────────────────
productSchema.index({ owner: 1, createdAt: -1 });
productSchema.index({ slug: 1 });

module.exports = mongoose.model('Product', productSchema);
