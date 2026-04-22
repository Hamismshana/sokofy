const path = require('path');
const Product = require('../models/Product');

// ─── GET /api/products ─────────────────────────────────────────────────────────
exports.getProducts = async (req, res) => {
  const { category, search, page = 1, limit = 20 } = req.query;

  const query = { isActive: true };
  if (category) query.category = category;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Product.countDocuments(query);

  const products = await Product.find(query)
    .populate('owner', 'name storeName avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    products,
  });
};

// ─── GET /api/products/:id ─────────────────────────────────────────────────────
exports.getProduct = async (req, res) => {
  // Support lookup by ID or slug
  const identifier = req.params.id;
  const isObjectId = /^[a-f\d]{24}$/i.test(identifier);

  const product = await Product.findOne(
    isObjectId ? { _id: identifier } : { slug: identifier }
  ).populate('owner', 'name storeName avatar bio');

  if (!product || !product.isActive) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  res.status(200).json({ success: true, product });
};

// ─── POST /api/products ────────────────────────────────────────────────────────
exports.createProduct = async (req, res) => {
  const { title, description, price, category } = req.body;

  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Product file is required.' });
  }

  if (!title || !price) {
    return res.status(400).json({ success: false, message: 'Title and price are required.' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;

  // Cover image (optional second upload field)
  let coverImage = null;
  if (req.files && req.files['cover']) {
    coverImage = `/uploads/covers/${req.files['cover'][0].filename}`;
  }

  const product = await Product.create({
    title,
    description,
    price: parseFloat(price),
    category: category || 'other',
    fileUrl,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    fileType: req.file.mimetype,
    coverImage,
    owner: req.user._id,
  });

  await product.populate('owner', 'name storeName');

  res.status(201).json({ success: true, product });
};

// ─── PUT /api/products/:id ─────────────────────────────────────────────────────
exports.updateProduct = async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found or not authorized.' });
  }

  const { title, description, price, category, isActive } = req.body;
  if (title) product.title = title;
  if (description) product.description = description;
  if (price) product.price = parseFloat(price);
  if (category) product.category = category;
  if (typeof isActive === 'boolean') product.isActive = isActive;

  await product.save();

  res.status(200).json({ success: true, product });
};

// ─── DELETE /api/products/:id ──────────────────────────────────────────────────
exports.deleteProduct = async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found or not authorized.' });
  }

  // Soft delete — keeps purchase records intact
  product.isActive = false;
  await product.save();

  res.status(200).json({ success: true, message: 'Product deactivated.' });
};

// ─── GET /api/products/seller/mine ────────────────────────────────────────────
exports.getMyProducts = async (req, res) => {
  const products = await Product.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, products });
};
