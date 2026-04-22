const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    user: {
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
    method: {
      type: String,
      enum: ['mpesa', 'airtel', 'card'],
      required: true,
    },
    phone: {
      type: String, // Phone number used for mobile money
    },
    status: {
      type: String,
      enum: ['initiated', 'pending', 'completed', 'failed', 'cancelled'],
      default: 'initiated',
    },
    // Raw response from payment gateway
    gatewayResponse: {
      type: mongoose.Schema.Types.Mixed,
    },
    // Provider transaction ID
    transactionId: {
      type: String,
    },
    // M-Pesa checkout request ID
    checkoutRequestId: {
      type: String,
    },
    paidAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Payment', paymentSchema);
