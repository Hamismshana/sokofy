const User = require('../models/User');
const { generateToken } = require('../utils/jwt');

/**
 * Send user data + token in response
 */
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      storeName: user.storeName,
      avatar: user.avatar,
    },
  });
};

// ─── POST /api/auth/register ───────────────────────────────────────────────────
exports.register = async (req, res) => {
  const { name, email, password, role, phone, storeName } = req.body;

  // Validate required fields
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and password are required.',
    });
  }

  // Only allow buyer or seller roles at registration
  const allowedRoles = ['buyer', 'seller'];
  const userRole = allowedRoles.includes(role) ? role : 'buyer';

  const user = await User.create({
    name,
    email,
    password,
    role: userRole,
    phone,
    storeName: userRole === 'seller' ? storeName || name : undefined,
  });

  sendTokenResponse(user, 201, res);
};

// ─── POST /api/auth/login ──────────────────────────────────────────────────────
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
    });
  }

  // Include password field (it's excluded by default)
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  sendTokenResponse(user, 200, res);
};

// ─── GET /api/auth/me ──────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({
    success: true,
    user,
  });
};

// ─── PUT /api/auth/profile ─────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  const { name, phone, storeName, bio } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, storeName, bio },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    user,
  });
};
