const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const orderSchema = new mongoose.Schema(
  {
    // Unique reference shown to buyer
    orderRef: {
      type: String,
      unique: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'TZS',
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['mpesa', 'airtel', 'card', 'free'],
      default: 'mpesa',
    },
    // Reference from payment provider
    paymentRef: {
      type: String,
      default: null,
    },
    // One-time secure download token (expires after use or time)
    downloadToken: {
      type: String,
    },
    downloadTokenExpiry: {
      type: Date,
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
    maxDownloads: {
      type: Number,
      default: 3, // Allow 3 downloads per purchase
    },
  },
  {
    timestamps: true,
  }
);

// ─── Auto-generate orderRef and downloadToken ─────────────────────────────────
orderSchema.pre('save', function (next) {
  if (!this.orderRef) {
    this.orderRef = `SKF-${Date.now()}-${uuidv4().substring(0, 6).toUpperCase()}`;
  }
  if (!this.downloadToken) {
    this.downloadToken = uuidv4().replace(/-/g, '');
    this.downloadTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
