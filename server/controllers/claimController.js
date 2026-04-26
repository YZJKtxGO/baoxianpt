const Claim = require('../models/t_claim');
const Order = require('../models/t_order');
const User = require('../models/t_user');
const InsuranceProduct = require('../models/t_insurance_product');

// 生成理赔单号
const generateClaimNo = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `CLM${timestamp}${random.toString().padStart(4, '0')}`;
};

// 创建理赔申请
const createClaim = async (req, res) => {
  try {
    const { order_id, accident_time, accident_reason, claim_amount, claim_material_url } = req.body;
    const create_by = req.user.user_id;

    // 检查订单是否存在
    const order = await Order.findByPk(order_id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    // 检查是否是用户自己的订单
    if (order.policy_holder_id !== create_by) {
      return res.status(403).json({ message: '无权操作此订单' });
    }

    // 生成理赔单号
    const claim_no = generateClaimNo();

    // 创建理赔申请
    const newClaim = await Claim.create({
      order_id,
      create_by,
      claim_no,
      accident_time,
      accident_reason,
      claim_amount,
      claim_material_url,
      claim_status: 1
    });

    res.status(201).json({ message: '理赔申请成功', claim: newClaim });
  } catch (error) {
    res.status(500).json({ message: '理赔申请失败', error });
  }
};

// 获取理赔列表
const getClaims = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const user_type = req.user.user_type;

    let claims;
    if (user_type === 2 || user_type === 4) {
      claims = await Claim.findAll({
        include: [
          { model: Order, as: 'order' },
          { model: User, as: 'creator', attributes: ['user_name'] }
        ]
      });
    } else {
      claims = await Claim.findAll({
        where: { create_by: user_id },
        include: [{ model: Order, as: 'order' }]
      });
    }

    res.status(200).json({ claims });
  } catch (error) {
    res.status(500).json({ message: '获取理赔列表失败', error });
  }
};

// 获取理赔审核列表
const getClaimReviewList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, claim_status } = req.query;
    const offset = (page - 1) * pageSize;

    const where = {};
    if (claim_status !== undefined && claim_status !== null) {
      where.claim_status = claim_status;
    }

    const { count, rows } = await Claim.findAndCountAll({
      where,
      include: [
        {
          model: Order,
          as: 'order',
          include: [
            { model: InsuranceProduct, as: 'product', attributes: ['product_name'] },
            { model: User, as: 'policyHolder', attributes: ['user_name'] }
          ]
        },
        { model: User, as: 'creator', attributes: ['user_name'] }
      ],
      order: [['apply_time', 'DESC']],
      limit: parseInt(pageSize),
      offset: offset
    });

    const list = rows.map(claim => {
      const claimData = claim.toJSON();
      return {
        claim_id: claimData.claim_id,
        claim_no: claimData.claim_no,
        order_id: claimData.order_id,
        product_name: claimData.order?.product?.product_name,
        accident_time: claimData.accident_time,
        accident_reason: claimData.accident_reason,
        claim_amount: claimData.claim_amount,
        pay_amount: claimData.pay_amount,
        claim_status: claimData.claim_status,
        apply_time: claimData.apply_time,
        close_time: claimData.close_time,
        reject_reason: claimData.reject_reason,
        claim_material_url: claimData.claim_material_url,
        user_name: claimData.order?.policyHolder?.user_name
      };
    });

    res.status(200).json({ list, total: count });
  } catch (error) {
    console.error('获取理赔审核列表失败:', error);
    res.status(500).json({ message: '获取理赔审核列表失败', error: error.message });
  }
};

// 获取理赔详情
const getClaimById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;
    const user_type = req.user.user_type;

    const claim = await Claim.findByPk(id, {
      include: [
        { model: Order, as: 'order' },
        { model: User, as: 'creator', attributes: ['user_name'] }
      ]
    });
    if (!claim) {
      return res.status(404).json({ message: '理赔不存在' });
    }

    if (user_type === 1 && claim.create_by !== user_id) {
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
    const { claim_status, pay_amount, reject_reason } = req.body;
    const update_by = req.user.user_id;

    const claim = await Claim.findByPk(id);
    if (!claim) {
      return res.status(404).json({ message: '理赔不存在' });
    }

    if (claim.claim_status === 3 || claim.claim_status === 4) {
      return res.status(400).json({ message: '理赔已处理' });
    }

    await claim.update({
      claim_status,
      pay_amount: pay_amount || null,
      reject_reason: reject_reason || null,
      update_by,
      close_time: new Date()
    });

    if (claim_status === 3) {
      const order = await Order.findByPk(claim.order_id);
      if (order) {
        await order.update({ order_status: 5 });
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
  getClaimReviewList,
  reviewClaim
};