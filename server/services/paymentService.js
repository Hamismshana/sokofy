const axios = require('axios');
const { normalizePhone } = require('../utils/validators');
const logger = require('../utils/logger');

/**
 * Get M-Pesa OAuth access token
 */
const getMpesaToken = async () => {
  const { MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_ENV } = process.env;
  const baseUrl =
    MPESA_ENV === 'production'
      ? 'https://api.safaricom.co.ke'
      : 'https://sandbox.safaricom.co.ke';

  const credentials = Buffer.from(
    `${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`
  ).toString('base64');

  const response = await axios.get(
    `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${credentials}` } }
  );

  return response.data.access_token;
};

/**
 * Initiate M-Pesa STK Push (Lipa Na M-Pesa Online)
 * @param {string} phone - Customer phone (255XXXXXXXXX)
 * @param {number} amount - Amount in TZS / KES
 * @param {string} orderId - Reference for callback matching
 */
const initiateMpesaSTK = async (phone, amount, orderId) => {
  const {
    MPESA_ENV,
    MPESA_SHORTCODE,
    MPESA_PASSKEY,
    MPESA_CALLBACK_URL,
  } = process.env;

  // ─── Sandbox simulation ────────────────────────────────────────────────────
  if (MPESA_ENV !== 'production') {
    logger.info(`[MPESA SANDBOX] STK Push to ${phone} for ${amount}`);
    return {
      simulated: true,
      CheckoutRequestID: `ws_CO_sim_${Date.now()}`,
      ResponseCode: '0',
      ResponseDescription: 'Success. Request accepted for processing',
      CustomerMessage: 'Success. Request accepted for processing',
    };
  }

  // ─── Real M-Pesa STK Push ──────────────────────────────────────────────────
  const token = await getMpesaToken();
  const baseUrl = 'https://api.safaricom.co.ke';

  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, '')
    .slice(0, 14);
  const password = Buffer.from(
    `${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`
  ).toString('base64');

  const normalizedPhone = normalizePhone(phone);

  const payload = {
    BusinessShortCode: MPESA_SHORTCODE,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.round(amount),
    PartyA: normalizedPhone,
    PartyB: MPESA_SHORTCODE,
    PhoneNumber: normalizedPhone,
    CallBackURL: `${MPESA_CALLBACK_URL}`,
    AccountReference: `SOKOFY-${orderId}`,
    TransactionDesc: 'Sokofy Digital Product Purchase',
  };

  const response = await axios.post(
    `${baseUrl}/mpesa/stkpush/v1/processrequest`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  return response.data;
};

/**
 * Simulate Airtel Money payment (sandbox only for now)
 */
const initiateAirtelPayment = async (phone, amount, orderId) => {
  logger.info(`[AIRTEL SANDBOX] Payment from ${phone} for ${amount}`);
  return {
    simulated: true,
    transactionId: `AIRTEL_sim_${Date.now()}`,
    status: 'TS',
    message: 'Transaction initiated',
  };
};

module.exports = { initiateMpesaSTK, initiateAirtelPayment };
