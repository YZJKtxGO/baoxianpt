const RiskRule = require('../models/t_risk_rule');

// 获取风控规则
const getRiskRules = async (req, res) => {
  try {
    const { rule_type } = req.query;
    const where = {};
    
    if (rule_type) where.rule_type = rule_type;
    
    const rules = await RiskRule.findAll({ where });
    res.status(200).json({ rules });
  } catch (error) {
    res.status(500).json({ message: '获取风控规则失败', error });
  }
};

// 创建风控规则（管理员）
const createRiskRule = async (req, res) => {
  try {
    const { rule_name, rule_type, rule_condition, rule_action } = req.body;
    
    const newRule = await RiskRule.create({
      rule_name,
      rule_type,
      rule_condition,
      rule_action,
      rule_status: 1
    });
    
    res.status(201).json({ message: '风控规则创建成功', rule: newRule });
  } catch (error) {
    res.status(500).json({ message: '风控规则创建失败', error });
  }
};

// 更新风控规则（管理员）
const updateRiskRule = async (req, res) => {
  try {
    const { id } = req.params;
    const { rule_name, rule_condition, rule_action, rule_status } = req.body;
    
    const rule = await RiskRule.findByPk(id);
    if (!rule) {
      return res.status(404).json({ message: '风控规则不存在' });
    }
    
    await rule.update({
      rule_name: rule_name || rule.rule_name,
      rule_condition: rule_condition || rule.rule_condition,
      rule_action: rule_action || rule.rule_action,
      rule_status: rule_status !== undefined ? rule_status : rule.rule_status
    });
    
    res.status(200).json({ message: '风控规则更新成功', rule });
  } catch (error) {
    res.status(500).json({ message: '风控规则更新失败', error });
  }
};

// 导入第三方数据（管理员）
const importThirdPartyData = async (req, res) => {
  try {
    const { data, type } = req.body;
    
    res.status(200).json({ message: '第三方数据导入成功', data: { type, count: data.length } });
  } catch (error) {
    res.status(500).json({ message: '第三方数据导入失败', error });
  }
};

// 获取风险分析报告（管理员）
const getRiskAnalysis = async (req, res) => {
  try {
    const analysis = {
      highRiskCount: 10,
      mediumRiskCount: 50,
      lowRiskCount: 200,
      riskTrend: [10, 15, 12, 8, 10, 12],
      highRiskRegions: ['北京', '上海', '广州', '深圳']
    };
    
    res.status(200).json({ message: '获取风险分析报告成功', analysis });
  } catch (error) {
    res.status(500).json({ message: '获取风险分析报告失败', error });
  }
};

module.exports = {
  getRiskRules,
  createRiskRule,
  updateRiskRule,
  importThirdPartyData,
  getRiskAnalysis
};