const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// ─── GET /api/user/dashboard ───────────────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  const userId = req.user._id;
  const role = req.user.role;

  if (role === 'seller') {
    // ── Seller dashboard ──────────────────────────────────────────────────────
    const [products, recentSales, user] = await Promise.all([
      Product.find({ owner: userId }).sort({ createdAt: -1 }),
      Order.find({ seller: userId, status: 'paid' })
        .populate('product', 'title price')
        .populate('buyer', 'name email')
        .sort({ createdAt: -1 })
        .limit(10),
      User.findById(userId),
    ]);

    // Monthly revenue breakdown (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          seller: userId,
          status: 'paid',
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const totalSales = await Order.countDocuments({ seller: userId, status: 'paid' });

    return res.status(200).json({
      success: true,
      role: 'seller',
      stats: {
        totalProducts: products.length,
        totalSales,
        totalEarnings: user.totalEarnings,
        monthlyRevenue,
      },
      products,
      recentSales,
    });
  }

  // ── Buyer dashboard ─────────────────────────────────────────────────────────
  const purchases = await Order.find({ buyer: userId, status: 'paid' })
    .populate('product', 'title price coverImage slug category fileName')
    .populate('seller', 'name storeName')
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    role: 'buyer',
    stats: {
      totalPurchases: purchases.length,
      totalSpent: purchases.reduce((sum, o) => sum + o.amount, 0),
    },
    purchases,
  });
};
