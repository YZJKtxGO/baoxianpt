const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const { auth, claimsAuth } = require('../middleware/auth');

// 创建理赔申请
router.post('/', auth, claimController.createClaim);

// 获取理赔列表（用户自己的理赔）
router.get('/', auth, claimController.getClaims);

// 获取理赔审核列表（管理员/理赔员）
router.get('/review/list', auth, claimsAuth, claimController.getClaimReviewList);

// 获取理赔详情
router.get('/:id', auth, claimController.getClaimById);

// 审核理赔（理赔员）
router.put('/:id/review', auth, claimsAuth, claimController.reviewClaim);

module.exports = router;