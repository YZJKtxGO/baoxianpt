const RiskRule = require('../models/RiskRule');

// 获取风控规则
const getRiskRules = async (req, res) => {
  try {
    const { type } = req.query;
    const query = {};
    
    if (type) query.type = type;
    
    const rules = await RiskRule.find(query);
    res.status(200).json({ rules });
  } catch (error) {
    res.status(500).json({ message: '获取风控规则失败', error });
  }
};

// 创建风控规则（管理员）
const createRiskRule = async (req, res) => {
  try {
    const { type, name, description, condition, action } = req.body;
    
    const newRule = new RiskRule({
      type,
      name,
      description,
      condition,
      action
    });
    
    await newRule.save();
    
    res.status(201).json({ message: '风控规则创建成功', rule: newRule });
  } catch (error) {
    res.status(500).json({ message: '风控规则创建失败', error });
  }
};

// 更新风控规则（管理员）
const updateRiskRule = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, condition, action } = req.body;
    
    const rule = await RiskRule.findById(id);
    if (!rule) {
      return res.status(404).json({ message: '风控规则不存在' });
    }
    
    // 更新信息
    if (name) rule.name = name;
    if (description) rule.description = description;
    if (condition) rule.condition = condition;
    if (action) rule.action = action;
    rule.updated_at = Date.now();
    
    await rule.save();
    
    res.status(200).json({ message: '风控规则更新成功', rule });
  } catch (error) {
    res.status(500).json({ message: '风控规则更新失败', error });
  }
};

// 导入第三方数据（管理员）
const importThirdPartyData = async (req, res) => {
  try {
    const { data, type } = req.body;
    
    // 这里可以根据实际需求处理导入的数据
    // 例如：将数据存储到数据库或进行风险分析
    
    res.status(200).json({ message: '第三方数据导入成功', data: { type, count: data.length } });
  } catch (error) {
    res.status(500).json({ message: '第三方数据导入失败', error });
  }
};

// 获取风险分析报告（管理员）
const getRiskAnalysis = async (req, res) => {
  try {
    // 这里可以根据实际需求生成风险分析报告
    // 例如：基于历史数据生成风险热力图、客户风险评分等
    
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