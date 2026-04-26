const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { auth, adminAuth } = require('../middleware/auth');

// 获取用户列表（管理员）
router.get('/users', auth, adminAuth, userController.getUserList);

// 更新用户信息（管理员）
router.put('/users/:id', auth, adminAuth, userController.updateUserStatus);

module.exports = router;