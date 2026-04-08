const Order = require('../models/Order');
const InsuranceProduct = require('../models/InsuranceProduct');
const User = require('../models/User');

// 生成订单号
const generateOrderNo = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `ORD${timestamp}${random.toString().padStart(4, '0')}`;
};

// 创建订单
const createOrder = async (req, res) => {
  try {
    const { product_id, premium, insured_info } = req.body;
    const user_id = req.user.id;
    
    // 检查商品是否存在
    const product = await InsuranceProduct.findByPk(product_id);
    if (!product) {
      return res.status(404).json({ message: '商品不存在' });
    }
    
    // 生成订单号
    const order_no = generateOrderNo();
    
    // 创建订单
    const newOrder = await Order.create({
      user_id,
      product_id,
      order_no,
      premium,
      insured_info
    });
    
    res.status(201).json({ message: '订单创建成功', order: newOrder });
  } catch (error) {
    res.status(500).json({ message: '订单创建失败', error });
  }
};

// 获取订单列表
const getOrders = async (req, res) => {
  try {
    const user_id = req.user.id;
    const user_role = req.user.role;
    
    let orders;
    if (user_role === '管理员' || user_role === '核保员' || user_role === '理赔员') {
      // 管理员、核保员、理赔员可以查看所有订单
      orders = await Order.findAll({
        include: [
          { model: InsuranceProduct, as: 'InsuranceProduct' },
          { model: User, as: 'User' }
        ]
      });
    } else {
      // 普通用户只能查看自己的订单
      orders = await Order.findAll({
        where: { user_id },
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
    const user_id = req.user.id;
    const user_role = req.user.role;
    
    const order = await Order.findByPk(id, {
      include: [
        { model: InsuranceProduct, as: 'InsuranceProduct' },
        { model: User, as: 'User' }
      ]
    });
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    
    // 普通用户只能查看自己的订单
    if (user_role === '普通用户' && order.user_id !== user_id) {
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
    const { payment_method } = req.body;
    const user_id = req.user.id;
    
    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    
    // 检查是否是用户自己的订单
    if (order.user_id !== user_id) {
      return res.status(403).json({ message: '无权操作此订单' });
    }
    
    // 检查订单状态
    if (order.status !== '待支付') {
      return res.status(400).json({ message: '订单状态不正确' });
    }
    
    // 更新订单状态
    await order.update({
      status: '已支付',
      payment_method,
      payment_time: new Date(),
      effective_date: new Date()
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
    const user_id = req.user.id;
    
    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    
    // 检查是否是用户自己的订单
    if (order.user_id !== user_id) {
      return res.status(403).json({ message: '无权操作此订单' });
    }
    
    // 检查订单状态
    if (order.status !== '已生效') {
      return res.status(400).json({ message: '订单状态不正确' });
    }
    
    // 更新订单状态
    await order.update({ status: '已退保' });
    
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
    
    // 检查订单状态
    if (order.status !== '已退保') {
      return res.status(400).json({ message: '订单状态不正确' });
    }
    
    // 更新订单状态
    await order.update({ status });
    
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