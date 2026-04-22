const path = require('path');
const fs = require('fs');
const Order = require('../models/Order');

// ─── GET /api/orders ───────────────────────────────────────────────────────────
// Returns orders for the logged-in buyer
exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ buyer: req.user._id, status: 'paid' })
    .populate('product', 'title price coverImage slug category')
    .populate('seller', 'name storeName')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, orders });
};

// ─── GET /api/orders/:id ───────────────────────────────────────────────────────
exports.getOrder = async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    buyer: req.user._id,
  })
    .populate('product', 'title price coverImage')
    .populate('seller', 'name storeName');

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  res.status(200).json({ success: true, order });
};

// ─── GET /api/orders/download/:token ──────────────────────────────────────────
// Secure file download via one-time token
exports.downloadProduct = async (req, res) => {
  const { token } = req.params;

  const order = await Order.findOne({
    downloadToken: token,
    status: 'paid',
  }).populate('product');

  if (!order) {
    return res.status(404).json({ success: false, message: 'Invalid or expired download link.' });
  }

  // Check token expiry
  if (new Date() > order.downloadTokenExpiry) {
    return res.status(410).json({ success: false, message: 'Download link has expired. Contact support.' });
  }

  // Check download count
  if (order.downloadCount >= order.maxDownloads) {
    return res.status(429).json({ success: false, message: 'Download limit reached. Contact support.' });
  }

  const product = order.product;
  const filePath = path.join(__dirname, '..', product.fileUrl);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'File not found on server. Contact seller.' });
  }

  // Increment download count
  order.downloadCount += 1;
  await order.save();

  // Stream the file
  res.download(filePath, product.fileName || path.basename(filePath), (err) => {
    if (err) {
      console.error('Download error:', err);
    }
  });
};

// ─── GET /api/orders/seller/sales ─────────────────────────────────────────────
// Returns sales for the logged-in seller
exports.getSellerSales = async (req, res) => {
  const orders = await Order.find({ seller: req.user._id, status: 'paid' })
    .populate('product', 'title price coverImage')
    .populate('buyer', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, orders });
};
