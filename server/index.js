const express = require('express');
const cors = require('cors');

const app = express();
const port = 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 数据库连接
const { sequelize, testConnection } = require('./config/db');

// 导入模型
const User = require('./models/t_user');
const Category = require('./models/t_category');
const InsuranceProduct = require('./models/t_insurance_product');
const Order = require('./models/t_order');
const Claim = require('./models/t_claim');
const RiskRule = require('./models/t_risk_rule');
const RefundApply = require('./models/t_refund_apply');
const Underwriter = require('./models/t_underwriter');
const ClaimAdjuster = require('./models/t_claim_adjuster');
const UnderwriteTrigger = require('./models/t_underwrite_trigger');
const ClaimTrigger = require('./models/t_claim_trigger');
const Report = require('./models/t_report');
const Refund = require('./models/t_refund');

// 同步数据库表
const syncDatabase = async () => {
  try {
    await sequelize.sync({ force: false }); // force: false 不会删除已存在的表
    console.log('数据库表同步成功');
  } catch (error) {
    console.error('数据库表同步失败:', error);
  }
};

// 测试连接并同步数据库
const initDatabase = async () => {
  await testConnection();
  await syncDatabase();
};

// 启动服务器
const startServer = async () => {
  try {
    // 先初始化数据库
    await initDatabase();

    // 然后导入路由
    const userRoutes = require('./routes/userRoutes');
    const productRoutes = require('./routes/productRoutes');
    const categoryRoutes = require('./routes/categoryRoutes');
    const orderRoutes = require('./routes/orderRoutes');
    const claimRoutes = require('./routes/claimRoutes');
    const riskRoutes = require('./routes/riskRoutes');
    const underwriteRoutes = require('./routes/underwriteRoutes');
    const refundRoutes = require('./routes/refundRoutes');
    const adminRoutes = require('./routes/adminRoutes');

    // 使用路由
    app.use('/api/auth', userRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/categories', categoryRoutes);
    app.use('/api/orders', orderRoutes);
    app.use('/api/claims', claimRoutes);
    app.use('/api/risk', riskRoutes);
    app.use('/api/underwrite', underwriteRoutes);
    app.use('/api/refunds', refundRoutes);
    app.use('/api/admin', adminRoutes);

    app.get('/', (req, res) => {
      res.send('Hello World!');
    });

    // 测试路由
    app.get('/api/test', (req, res) => {
      res.json({ message: 'Test route works!' });
    });

    // 启动服务器
    app.listen(port, () => {
      console.log(`服务器运行在 http://localhost:${port}`);
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
  }
};

// 执行启动
startServer();