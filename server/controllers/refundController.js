const RefundApply = require('../models/t_refund_apply');
const Order = require('../models/t_order');
const User = require('../models/t_user');
const InsuranceProduct = require('../models/t_insurance_product');

const getRefundList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, refund_status } = req.query;
    const offset = (page - 1) * pageSize;

    const where = {};
    if (refund_status !== undefined && refund_status !== null) {
      where.refund_status = refund_status;
    }

    const { count, rows } = await RefundApply.findAndCountAll({
      where,
      include: [
        {
          model: Order,
          as: 'order',
          include: [
            { model: InsuranceProduct, as: 'product', attributes: ['product_name'] }
          ]
        },
        { model: User, as: 'policyHolder', attributes: ['user_name'] }
      ],
      order: [['apply_time', 'DESC']],
      limit: parseInt(pageSize),
      offset: offset
    });

    const list = rows.map(refund => {
      const refundData = refund.toJSON();
      return {
        refund_id: refundData.refund_apply_id,
        order_id: refundData.order_id,
        product_name: refundData.order?.product?.product_name,
        user_name: refundData.policyHolder?.user_name,
        refund_amount: refundData.refund_amount,
        refund_premium: refundData.refund_premium,
        refund_reason: refundData.audit_opinion,
        refund_status: refundData.refund_status,
        apply_time: refundData.apply_time,
        audit_time: refundData.audit_time,
        review_time: refundData.audit_time,
        review_comment: refundData.audit_opinion
      };
    });

    res.status(200).json({ list, total: count });
  } catch (error) {
    console.error('获取退保列表失败:', error);
    res.status(500).json({ message: '获取退保列表失败', error: error.message });
  }
};

const reviewRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const { refund_status, review_comment } = req.body;

    const refund = await RefundApply.findByPk(id);
    if (!refund) {
      return res.status(404).json({ message: '退保申请不存在' });
    }

    if (refund.refund_status === 3 || refund.refund_status === 4) {
      return res.status(400).json({ message: '退保申请已处理' });
    }

    await refund.update({
      refund_status,
      audit_opinion: review_comment,
      audit_time: new Date()
    });

    if (refund_status === 3) {
      const order = await Order.findByPk(refund.order_id);
      if (order) {
        await order.update({ order_status: 4 });
      }
    }

    res.status(200).json({ message: '退保审核成功' });
  } catch (error) {
    console.error('退保审核失败:', error);
    res.status(500).json({ message: '退保审核失败', error: error.message });
  }
};

module.exports = {
  getRefundList,
  reviewRefund
};