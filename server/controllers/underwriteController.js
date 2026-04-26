const UnderwriteTrigger = require('../models/t_underwrite_trigger');
const Order = require('../models/t_order');
const InsuranceProduct = require('../models/t_insurance_product');
const User = require('../models/t_user');
const RiskRule = require('../models/t_risk_rule');

const getUnderwriteList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, underwrite_status } = req.query;
    const offset = (page - 1) * pageSize;

    const where = {};
    if (underwrite_status !== undefined && underwrite_status !== null) {
      where.trigger_status = underwrite_status;
    }

    const { count, rows } = await UnderwriteTrigger.findAndCountAll({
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
        { model: RiskRule, as: 'rule', attributes: ['rule_name', 'rule_type'] }
      ],
      order: [['create_time', 'DESC']],
      limit: parseInt(pageSize),
      offset: offset
    });

    const list = rows && rows.length > 0 ? rows.map(trigger => {
      const triggerData = trigger.toJSON();
      return {
        trigger_id: triggerData.rel_id,
        order_id: triggerData.order_id,
        product_name: triggerData.order?.product?.product_name || '',
        user_name: triggerData.order?.policyHolder?.user_name || '',
        insured_name: triggerData.order?.insured_name || '',
        insured_id_card: triggerData.order?.insured_id_card || '',
        trigger_type: triggerData.rule?.rule_type === 1 ? 1 : 2,
        trigger_reason: triggerData.trigger_reason || '',
        underwrite_status: triggerData.trigger_status,
        underwrite_time: triggerData.update_time,
        underwrite_comment: triggerData.underwrite_comment || '',
        underwriter_name: triggerData.underwriter_name || ''
      };
    }) : [];

    res.status(200).json({ list, total: count });
  } catch (error) {
    console.error('获取核保列表失败:', error);
    res.status(500).json({ message: '获取核保列表失败', error: error.message });
  }
};

const reviewUnderwrite = async (req, res) => {
  try {
    const { id } = req.params;
    const { underwrite_status, underwrite_comment } = req.body;

    const trigger = await UnderwriteTrigger.findByPk(id);
    if (!trigger) {
      return res.status(404).json({ message: '核保记录不存在' });
    }

    if (trigger.trigger_status !== 1) {
      return res.status(400).json({ message: '该记录已处理，无法再次审核' });
    }

    await trigger.update({
      trigger_status: underwrite_status,
      underwrite_comment: underwrite_comment,
      update_time: new Date()
    });

    res.status(200).json({ message: '审核提交成功' });
  } catch (error) {
    console.error('审核提交失败:', error);
    res.status(500).json({ message: '审核提交失败', error: error.message });
  }
};

module.exports = {
  getUnderwriteList,
  reviewUnderwrite
};