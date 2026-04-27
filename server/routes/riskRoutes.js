const express = require('express');
const router = express.Router();
const riskController = require('../controllers/riskController');
const { auth, adminAuth } = require('../middleware/auth');

// 获取风控规则
router.get('/rules', auth, riskController.getRiskRules);

// 创建风控规则（管理员）
router.post('/rules', auth, adminAuth, riskController.createRiskRule);

// 更新风控规则（管理员）
router.put('/rules/:id', auth, adminAuth, riskController.updateRiskRule);

// 导入第三方数据（管理员）
router.post('/import', auth, adminAuth, riskController.importThirdPartyData);

// 获取风险分析报告（管理员、核保员、理赔员）
router.get('/analysis', auth, (req, res, next) => {
  if (req.user.user_type !== 2 && req.user.user_type !== 3 && req.user.user_type !== 4) {
    return res.status(403).json({ message: '权限不足' });
  }
  next();
}, riskController.getRiskAnalysis);

module.exports = router;