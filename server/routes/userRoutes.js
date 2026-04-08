const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { auth, adminAuth } = require('../middleware/auth');

// 注册
router.post('/register', userController.register);

// 登录
router.post('/login', userController.login);

// 获取个人信息
router.get('/profile', auth, userController.getProfile);

// 更新个人信息
router.put('/profile', auth, userController.updateProfile);

// 获取用户列表（管理员）
router.get('/', auth, adminAuth, userController.getUserList);

// 更新用户状态（管理员）
router.put('/status', auth, adminAuth, userController.updateUserStatus);

module.exports = router;