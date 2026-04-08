const Claim = require('../models/Claim');
const Order = require('../models/Order');
const User = require('../models/User');

// 生成理赔单号
const generateClaimNo = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `CLM${timestamp}${random.toString().padStart(4, '0')}`;
};

// 创建理赔申请
const createClaim = async (req, res) => {
  try {
    const { order_id, claim_amount, accident_info, materials } = req.body;
    const user_id = req.user.id;
    
    // 检查订单是否存在
    const order = await Order.findByPk(order_id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    
    // 检查是否是用户自己的订单
    if (order.user_id !== user_id) {
      return res.status(403).json({ message: '无权操作此订单' });
    }
    
    // 生成理赔单号
    const claim_no = generateClaimNo();
    
    // 创建理赔申请
    const newClaim = await Claim.create({
      user_id,
      order_id,
      claim_no,
      claim_amount,
      accident_info,
      materials
    });
    
    res.status(201).json({ message: '理赔申请成功', claim: newClaim });
  } catch (error) {
    res.status(500).json({ message: '理赔申请失败', error });
  }
};

// 获取理赔列表
const getClaims = async (req, res) => {
  try {
    const user_id = req.user.id;
    const user_role = req.user.role;
    
    let claims;
    if (user_role === '管理员' || user_role === '理赔员') {
      // 管理员、理赔员可以查看所有理赔
      claims = await Claim.findAll({
        include: [
          { model: Order, as: 'Order' },
          { model: User, as: 'User' }
        ]
      });
    } else {
      // 普通用户只能查看自己的理赔
      claims = await Claim.findAll({
        where: { user_id },
        include: [{ model: Order, as: 'Order' }]
      });
    }
    
    res.status(200).json({ claims });
  } catch (error) {
    res.status(500).json({ message: '获取理赔列表失败', error });
  }
};

// 获取理赔详情
const getClaimById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;
    const user_role = req.user.role;
    
    const claim = await Claim.findByPk(id, {
      include: [
        { model: Order, as: 'Order' },
        { model: User, as: 'User' }
      ]
    });
    if (!claim) {
      return res.status(404).json({ message: '理赔不存在' });
    }
    
    // 普通用户只能查看自己的理赔
    if (user_role === '普通用户' && claim.user_id !== user_id) {
      return res.status(403).json({ message: '无权查看此理赔' });
    }
    
    res.status(200).json({ claim });
  } catch (error) {
    res.status(500).json({ message: '获取理赔详情失败', error });
  }
};

// 审核理赔（理赔员）
const reviewClaim = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const claim = await Claim.findByPk(id);
    if (!claim) {
      return res.status(404).json({ message: '理赔不存在' });
    }
    
    // 检查理赔状态
    if (claim.status === '已通过' || claim.status === '已拒绝') {
      return res.status(400).json({ message: '理赔已处理' });
    }
    
    // 更新理赔状态
    await claim.update({ status });
    
    // 如果理赔通过，更新订单状态
    if (status === '已通过') {
      const order = await Order.findByPk(claim.order_id);
      if (order) {
        await order.update({ status: '已理赔' });
      }
    }
    
    res.status(200).json({ message: '理赔审核成功', claim });
  } catch (error) {
    res.status(500).json({ message: '理赔审核失败', error });
  }
};

module.exports = {
  createClaim,
  getClaims,
  getClaimById,
  reviewClaim
};