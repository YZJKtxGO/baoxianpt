const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { auth, adminAuth } = require('../middleware/auth');

// 获取商品列表
router.get('/', productController.getProducts);

// 获取商品详情
router.get('/:id', productController.getProductById);

// 创建商品（管理员）
router.post('/', auth, adminAuth, productController.createProduct);

// 更新商品（管理员）
router.put('/:id', auth, adminAuth, productController.updateProduct);

// 删除商品（管理员）
router.delete('/:id', auth, adminAuth, productController.deleteProduct);

module.exports = router;