const Order = require('../models/Order');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { initiateMpesaSTK, initiateAirtelPayment } = require('../services/paymentService');
const { normalizePhone, isValidPhone } = require('../utils/validators');
const logger = require('../utils/logger');

// ─── POST /api/payment/mpesa ───────────────────────────────────────────────────
exports.initiateMpesa = async (req, res) => {
  const { productId, phone } = req.body;

  if (!productId || !phone) {
    return res.status(400).json({ success: false, message: 'Product ID and phone number are required.' });
  }

  if (!isValidPhone(phone)) {
    return res.status(400).json({ success: false, message: 'Invalid phone number. Use format: 0712345678 or 255712345678' });
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  // Check if buyer already purchased this product
  const existingOrder = await Order.findOne({
    buyer: req.user._id,
    product: productId,
    status: 'paid',
  });
  if (existingOrder) {
    return res.status(409).json({
      success: false,
      message: 'You already own this product.',
      downloadToken: existingOrder.downloadToken,
    });
  }

  // Create a pending order
  const order = await Order.create({
    buyer: req.user._id,
    product: productId,
    seller: product.owner,
    amount: product.price,
    currency: 'TZS',
    paymentMethod: 'mpesa',
  });

  // Initiate STK Push
  const normalizedPhone = normalizePhone(phone);
  const stkResult = await initiateMpesaSTK(normalizedPhone, product.price, order._id);

  // Record payment attempt
  const payment = await Payment.create({
    order: order._id,
    user: req.user._id,
    amount: product.price,
    method: 'mpesa',
    phone: normalizedPhone,
    status: 'pending',
    checkoutRequestId: stkResult.CheckoutRequestID,
    gatewayResponse: stkResult,
  });

  // In sandbox mode, auto-confirm payment immediately
  if (stkResult.simulated) {
    await confirmOrderPayment(order._id, payment._id, `SIM_${Date.now()}`);
    const updatedOrder = await Order.findById(order._id);
    return res.status(200).json({
      success: true,
      message: 'Payment successful (sandbox). Your download is ready.',
      order: updatedOrder,
      downloadToken: updatedOrder.downloadToken,
      simulated: true,
    });
  }

  res.status(200).json({
    success: true,
    message: 'STK Push sent to your phone. Enter your M-Pesa PIN to complete.',
    orderId: order._id,
    checkoutRequestId: stkResult.CheckoutRequestID,
  });
};

// ─── POST /api/payment/airtel ──────────────────────────────────────────────────
exports.initiateAirtel = async (req, res) => {
  const { productId, phone } = req.body;

  if (!productId || !phone) {
    return res.status(400).json({ success: false, message: 'Product ID and phone are required.' });
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const order = await Order.create({
    buyer: req.user._id,
    product: productId,
    seller: product.owner,
    amount: product.price,
    currency: 'TZS',
    paymentMethod: 'airtel',
  });

  const result = await initiateAirtelPayment(phone, product.price, order._id);

  const payment = await Payment.create({
    order: order._id,
    user: req.user._id,
    amount: product.price,
    method: 'airtel',
    phone,
    status: 'pending',
    transactionId: result.transactionId,
    gatewayResponse: result,
  });

  if (result.simulated) {
    await confirmOrderPayment(order._id, payment._id, result.transactionId);
    const updatedOrder = await Order.findById(order._id);
    return res.status(200).json({
      success: true,
      message: 'Payment successful (sandbox).',
      order: updatedOrder,
      downloadToken: updatedOrder.downloadToken,
      simulated: true,
    });
  }

  res.status(200).json({ success: true, message: 'Airtel Money payment initiated.', orderId: order._id });
};

// ─── POST /api/payment/mpesa/callback ─────────────────────────────────────────
// Called by Safaricom servers after STK Push result
exports.mpesaCallback = async (req, res) => {
  try {
    const { Body } = req.body;
    const result = Body.stkCallback;
    const { CheckoutRequestID, ResultCode, CallbackMetadata } = result;

    const payment = await Payment.findOne({ checkoutRequestId: CheckoutRequestID });
    if (!payment) {
      logger.warn(`Callback for unknown checkout: ${CheckoutRequestID}`);
      return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
    }

    if (ResultCode === 0) {
      // Payment successful — extract transaction ID from metadata
      const items = CallbackMetadata.Item;
      const mpesaReceiptItem = items.find(i => i.Name === 'MpesaReceiptNumber');
      const transactionId = mpesaReceiptItem ? mpesaReceiptItem.Value : null;

      payment.status = 'completed';
      payment.transactionId = transactionId;
      payment.paidAt = new Date();
      payment.gatewayResponse = result;
      await payment.save();

      await confirmOrderPayment(payment.order, payment._id, transactionId);
    } else {
      payment.status = 'failed';
      payment.gatewayResponse = result;
      await payment.save();

      await Order.findByIdAndUpdate(payment.order, { status: 'failed' });
    }

    res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (error) {
    logger.error('M-Pesa callback error:', error.message);
    res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
};

// ─── GET /api/payment/verify/:orderId ─────────────────────────────────────────
exports.verifyPayment = async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.orderId,
    buyer: req.user._id,
  }).populate('product', 'title price');

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  res.status(200).json({
    success: true,
    order: {
      _id: order._id,
      status: order.status,
      downloadToken: order.status === 'paid' ? order.downloadToken : null,
      product: order.product,
    },
  });
};

// ─── Helper: confirm an order and update seller earnings ──────────────────────
const confirmOrderPayment = async (orderId, paymentId, transactionId) => {
  const order = await Order.findByIdAndUpdate(
    orderId,
    { status: 'paid', paymentRef: transactionId },
    { new: true }
  );

  if (!order) return;

  // Increment product sales stats
  await Product.findByIdAndUpdate(order.product, {
    $inc: { totalSales: 1, totalRevenue: order.amount },
  });

  // Increment seller earnings
  await User.findByIdAndUpdate(order.seller, {
    $inc: { totalEarnings: order.amount },
  });

  logger.success(`Order ${order.orderRef} confirmed. Amount: ${order.amount} TZS`);
};
