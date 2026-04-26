const Order = require('../models/t_order');
const InsuranceProduct = require('../models/t_insurance_product');
const User = require('../models/t_user');

// 生成订单号
const generateOrderNo = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `ORD${timestamp}${random.toString().padStart(4, '0')}`;
};

// 创建订单
const createOrder = async (req, res) => {
  try {
    const {
      product_id,
      insured_name,
      insured_id_card,
      insured_amount,
      premium,
      effective_time,
      expire_time,
      pay_type
    } = req.body;
    const policy_holder_id = req.user.user_id;
    
    // 检查商品是否存在
    const product = await InsuranceProduct.findByPk(product_id);
    if (!product) {
      return res.status(404).json({ message: '商品不存在' });
    }
    
    // 生成订单号
    const order_no = generateOrderNo();
    
    // 创建订单
    const newOrder = await Order.create({
      product_id,
      policy_holder_id,
      order_no,
      insured_name,
      insured_id_card,
      insured_amount,
      premium,
      effective_time,
      expire_time,
      order_status: 1,
      pay_type
    });
    
    res.status(201).json({ message: '订单创建成功', order: newOrder });
  } catch (error) {
    res.status(500).json({ message: '订单创建失败', error });
  }
};

// 获取订单列表
const getOrders = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const user_type = req.user.user_type;
    
    let orders;
    if (user_type === 2 || user_type === 3 || user_type === 4) {
      orders = await Order.findAll({
        include: [
          { model: InsuranceProduct, as: 'InsuranceProduct' },
          { model: User, as: 'User' }
        ]
      });
    } else {
      orders = await Order.findAll({
        where: { policy_holder_id: user_id },
        include: [{ model: InsuranceProduct, as: 'InsuranceProduct' }]
      });
    }
    
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: '获取订单列表失败', error });
  }
};

// 获取订单详情
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;
    const user_type = req.user.user_type;
    
    const order = await Order.findByPk(id, {
      include: [
        { model: InsuranceProduct, as: 'InsuranceProduct' },
        { model: User, as: 'User' }
      ]
    });
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    
    if (user_type === 1 && order.policy_holder_id !== user_id) {
      return res.status(403).json({ message: '无权查看此订单' });
    }
    
    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: '获取订单详情失败', error });
  }
};

// 支付订单
const payOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { pay_type } = req.body;
    const user_id = req.user.user_id;
    
    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    
    if (order.policy_holder_id !== user_id) {
      return res.status(403).json({ message: '无权操作此订单' });
    }
    
    if (order.order_status !== 1) {
      return res.status(400).json({ message: '订单状态不正确' });
    }
    
    await order.update({
      order_status: 2,
      pay_type,
      pay_time: new Date()
    });
    
    res.status(200).json({ message: '支付成功', order });
  } catch (error) {
    res.status(500).json({ message: '支付失败', error });
  }
};

// 申请退保
const applyRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;
    
    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    
    if (order.policy_holder_id !== user_id) {
      return res.status(403).json({ message: '无权操作此订单' });
    }
    
    if (order.order_status !== 3) {
      return res.status(400).json({ message: '订单状态不正确' });
    }
    
    await order.update({ order_status: 4 });
    
    res.status(200).json({ message: '退保申请成功', order });
  } catch (error) {
    res.status(500).json({ message: '退保申请失败', error });
  }
};

// 审核退保（核保员）
const reviewRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    
    if (order.order_status !== 4) {
      return res.status(400).json({ message: '订单状态不正确' });
    }
    
    await order.update({ order_status: status });
    
    res.status(200).json({ message: '退保审核成功', order });
  } catch (error) {
    res.status(500).json({ message: '退保审核失败', error });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  payOrder,
  applyRefund,
  reviewRefund
};