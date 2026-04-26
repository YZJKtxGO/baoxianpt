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

initDatabase();

// 路由
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const claimRoutes = require('./routes/claimRoutes');
const riskRoutes = require('./routes/riskRoutes');
app.use('/api/auth', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/risk', riskRoutes);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`服务器运行在 http://localhost:${port}`);
});