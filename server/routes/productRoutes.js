const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/fileUpload');

// Public routes
router.get('/', getProducts);
router.get('/:id', getProduct);

// Seller only routes
router.get('/seller/mine', protect, authorize('seller', 'admin'), getMyProducts);
router.post(
  '/',
  protect,
  authorize('seller', 'admin'),
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  createProduct
);
router.put('/:id', protect, authorize('seller', 'admin'), updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), deleteProduct);

module.exports = router;
