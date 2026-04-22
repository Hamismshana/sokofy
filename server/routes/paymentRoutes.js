const express = require('express');
const router = express.Router();
const {
  initiateMpesa,
  initiateAirtel,
  mpesaCallback,
  verifyPayment,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/mpesa', protect, initiateMpesa);
router.post('/airtel', protect, initiateAirtel);
router.post('/mpesa/callback', mpesaCallback); // No auth — called by Safaricom
router.get('/verify/:orderId', protect, verifyPayment);

module.exports = router;
