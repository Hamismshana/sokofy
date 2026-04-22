// orderRoutes.js
const express = require('express');
const router = express.Router();
const { getMyOrders, getOrder, downloadProduct, getSellerSales } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getMyOrders);
router.get('/seller/sales', protect, authorize('seller', 'admin'), getSellerSales);
router.get('/download/:token', downloadProduct); // No auth — token IS the auth
router.get('/:id', protect, getOrder);

module.exports = router;
