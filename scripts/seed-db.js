require('dotenv').config({ path: '../server/.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ── Minimal inline models for seeding ─────────────────────────────────────────
const userSchema = new mongoose.Schema({ name: String, email: String, password: String, role: String, storeName: String, totalEarnings: { type: Number, default: 0 } }, { timestamps: true });
const productSchema = new mongoose.Schema({ title: String, description: String, price: Number, currency: { type: String, default: 'TZS' }, fileUrl: String, fileName: String, category: String, owner: mongoose.Schema.Types.ObjectId, slug: String, isActive: { type: Boolean, default: true }, totalSales: { type: Number, default: 0 }, totalRevenue: { type: Number, default: 0 } }, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sokofy');
  console.log('✅ Connected to MongoDB');

  // Clear existing
  await User.deleteMany({});
  await Product.deleteMany({});
  console.log('🗑️  Cleared existing data');

  // Create users
  const hash = await bcrypt.hash('password123', 12);

  const seller = await User.create({
    name: 'Amina Diallo', email: 'amina@sokofy.test',
    password: hash, role: 'seller', storeName: 'Amina Digital Store',
  });

  const buyer = await User.create({
    name: 'John Mwangi', email: 'john@sokofy.test',
    password: hash, role: 'buyer',
  });

  // Create products
  const products = [
    { title: 'Complete Business Plan Template', description: 'A ready-to-use business plan template tailored for East African entrepreneurs. Covers market analysis, financial projections, and strategy.', price: 15000, category: 'template', slug: 'business-plan-template-tz', fileName: 'business_plan.pdf' },
    { title: 'Excel Accounting System for SMEs', description: 'Full-featured Excel accounting workbook. Track income, expenses, invoices, and generate financial reports.', price: 25000, category: 'template', slug: 'excel-accounting-sme', fileName: 'accounting_system.xlsx' },
    { title: 'Jinsi ya Kuwekeza DSE — Guide Kamili', description: 'Mwongozo wa kina wa kuwekeza katika Dar es Salaam Stock Exchange. Yanafaa kwa waanzilishi na wastadi.', price: 12000, category: 'ebook', slug: 'dse-investment-guide-sw', fileName: 'dse_guide.pdf' },
    { title: 'Social Media Marketing Course', description: 'Learn how to grow your business on Instagram, TikTok, and Facebook with practical Tanzanian market examples.', price: 35000, category: 'course', slug: 'social-media-marketing-course', fileName: 'smm_course.zip' },
    { title: 'Mobile App UI Kit — African Themes', description: 'Beautiful Figma UI kit with 80+ screens inspired by African colors and typography. Perfect for fintech, marketplace, and food apps.', price: 20000, category: 'template', slug: 'african-ui-kit-figma', fileName: 'ui_kit.zip' },
  ];

  for (const p of products) {
    await Product.create({
      ...p,
      fileUrl: `/uploads/${p.fileName}`,
      currency: 'TZS',
      owner: seller._id,
    });
  }

  console.log('🌱 Seeded:');
  console.log('   👤 Seller: amina@sokofy.test / password123');
  console.log('   👤 Buyer:  john@sokofy.test / password123');
  console.log(`   📦 ${products.length} products created`);
  await mongoose.disconnect();
  console.log('✅ Done!');
};

seed().catch(e => { console.error(e); process.exit(1); });
