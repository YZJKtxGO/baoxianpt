const { Op } = require('sequelize');
const InsuranceProduct = require('../models/t_insurance_product');

// 获取商品列表
const getProducts = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, keyword, category_id, status } = req.query;
    const where = {};
    
    // 筛选条件
    if (keyword) where.product_name = { [Op.like]: `%${keyword}%` };
    if (category_id) where.category_id = category_id;
    if (status !== undefined) where.product_status = status;
    
    const { count, rows } = await InsuranceProduct.findAndCountAll({
      where,
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize),
      order: [['create_time', 'DESC']]
    });
    
    // 添加分类名称
    const Category = require('../models/t_category');
    const products = await Promise.all(rows.map(async (product) => {
      const productData = product.toJSON();
      const category = await Category.findByPk(productData.category_id);
      productData.category_name = category ? category.category_name : '';
      return productData;
    }));
    
    res.status(200).json({ products, total: count });
  } catch (error) {
    res.status(500).json({ message: '获取商品列表失败', error: error.message });
  }
};

// 获取商品详情
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await InsuranceProduct.findByPk(id);
    
    if (!product) {
      return res.status(404).json({ message: '商品不存在' });
    }
    
    res.status(200).json({ product });
  } catch (error) {
    res.status(500).json({ message: '获取商品详情失败', error });
  }
};

// 创建商品（管理员）
const createProduct = async (req, res) => {
  try {
    const {
      product_name,
      category_id,
      insurance_type,
      protection_period,
      applicable_people,
      insured_amount_range,
      rate_table,
      protection_scope,
      exemption_clause,
      insure_condition
    } = req.body;

    const errors = [];
    if (!product_name) errors.push('商品名称不能为空');
    if (!category_id) errors.push('分类ID不能为空');
    if (!insurance_type) errors.push('保险类型不能为空');
    if (!protection_period) errors.push('保障期限不能为空');
    if (!applicable_people) errors.push('适用人群不能为空');
    if (!insured_amount_range) errors.push('保额范围不能为空');
    if (!rate_table) errors.push('费率表不能为空');
    if (!protection_scope) errors.push('保障范围不能为空');
    if (!exemption_clause) errors.push('免责条款不能为空');
    if (!insure_condition) errors.push('投保条件不能为空');

    if (errors.length > 0) {
      return res.status(400).json({ message: errors.join('; ') });
    }

    const Category = require('../models/t_category');
    const category = await Category.findByPk(category_id);
    if (!category) {
      return res.status(400).json({ message: '分类不存在' });
    }

    const newProduct = await InsuranceProduct.create({
      product_name,
      category_id,
      insurance_type,
      protection_period,
      applicable_people,
      insured_amount_range,
      rate_table: typeof rate_table === 'string' ? rate_table : JSON.stringify(rate_table),
      protection_scope: typeof protection_scope === 'string' ? protection_scope : JSON.stringify(protection_scope),
      exemption_clause: typeof exemption_clause === 'string' ? exemption_clause : JSON.stringify(exemption_clause),
      insure_condition: typeof insure_condition === 'string' ? insure_condition : JSON.stringify(insure_condition),
      product_status: 1
    });

    res.status(201).json({ message: '商品创建成功', product: newProduct });
  } catch (error) {
    res.status(500).json({ message: '商品创建失败', error: error.message });
  }
};

// 更新商品（管理员）
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      product_name,
      category_id,
      insurance_type,
      protection_period,
      applicable_people,
      insured_amount_range,
      rate_table,
      protection_scope,
      exemption_clause,
      insure_condition,
      product_status
    } = req.body;

    const product = await InsuranceProduct.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: '商品不存在' });
    }

    if (category_id) {
      const Category = require('../models/t_category');
      const category = await Category.findByPk(category_id);
      if (!category) {
        return res.status(400).json({ message: '分类不存在' });
      }
    }

    const updateData = {};
    if (product_name !== undefined) updateData.product_name = product_name;
    if (category_id !== undefined) updateData.category_id = category_id;
    if (insurance_type !== undefined) updateData.insurance_type = insurance_type;
    if (protection_period !== undefined) updateData.protection_period = protection_period;
    if (applicable_people !== undefined) updateData.applicable_people = applicable_people;
    if (insured_amount_range !== undefined) updateData.insured_amount_range = insured_amount_range;
    if (rate_table !== undefined) updateData.rate_table = typeof rate_table === 'string' ? rate_table : JSON.stringify(rate_table);
    if (protection_scope !== undefined) updateData.protection_scope = typeof protection_scope === 'string' ? protection_scope : JSON.stringify(protection_scope);
    if (exemption_clause !== undefined) updateData.exemption_clause = typeof exemption_clause === 'string' ? exemption_clause : JSON.stringify(exemption_clause);
    if (insure_condition !== undefined) updateData.insure_condition = typeof insure_condition === 'string' ? insure_condition : JSON.stringify(insure_condition);
    if (product_status !== undefined) updateData.product_status = product_status;

    await product.update(updateData);

    res.status(200).json({ message: '商品更新成功', product });
  } catch (error) {
    res.status(500).json({ message: '商品更新失败', error: error.message });
  }
};

// 删除商品（管理员）
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await InsuranceProduct.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: '商品不存在' });
    }

    const Order = require('../models/t_order');
    const orderCount = await Order.count({ where: { product_id: id } });
    if (orderCount > 0) {
      return res.status(400).json({ message: `该商品有 ${orderCount} 个订单，无法删除` });
    }

    await product.destroy();

    res.status(200).json({ message: '商品删除成功' });
  } catch (error) {
    res.status(500).json({ message: '商品删除失败', error: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};