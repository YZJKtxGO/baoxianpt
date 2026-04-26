const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { auth, adminAuth } = require('../middleware/auth');

// 获取分类列表
router.get('/', categoryController.getCategories);

// 获取分类详情
router.get('/:id', categoryController.getCategoryById);

// 创建分类（管理员）
router.post('/', auth, adminAuth, categoryController.createCategory);

// 更新分类（管理员）
router.put('/:id', auth, adminAuth, categoryController.updateCategory);

// 删除分类（管理员）
router.delete('/:id', auth, adminAuth, categoryController.deleteCategory);

module.exports = router;