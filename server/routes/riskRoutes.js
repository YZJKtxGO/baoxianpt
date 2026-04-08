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

// 获取风险分析报告（管理员）
router.get('/analysis', auth, adminAuth, riskController.getRiskAnalysis);

module.exports = router;