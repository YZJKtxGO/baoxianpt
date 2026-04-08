const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { auth, underwriterAuth } = require('../middleware/auth');

// 创建订单
router.post('/', auth, orderController.createOrder);

// 获取订单列表
router.get('/', auth, orderController.getOrders);

// 获取订单详情
router.get('/:id', auth, orderController.getOrderById);

// 支付订单
router.put('/:id/pay', auth, orderController.payOrder);

// 申请退保
router.post('/:id/refund', auth, orderController.applyRefund);

// 审核退保（核保员）
router.put('/:id/refund', auth, underwriterAuth, orderController.reviewRefund);

module.exports = router;