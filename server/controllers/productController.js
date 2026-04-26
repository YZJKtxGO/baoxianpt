const InsuranceProduct = require('../models/t_insurance_product');

// 获取商品列表
const getProducts = async (req, res) => {
  try {
    const { insurance_type, protection_period, applicable_people, category_id } = req.query;
    const where = {};
    
    // 筛选条件
    if (insurance_type) where.insurance_type = insurance_type;
    if (protection_period) where.protection_period = protection_period;
    if (applicable_people) where.applicable_people = applicable_people;
    if (category_id) where.category_id = category_id;
    
    const products = await InsuranceProduct.findAll({ where });
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ message: '获取商品列表失败', error });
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
    
    const newProduct = await InsuranceProduct.create({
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
      product_status: 1
    });
    
    res.status(201).json({ message: '商品创建成功', product: newProduct });
  } catch (error) {
    res.status(500).json({ message: '商品创建失败', error });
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
    
    // 更新信息
    await product.update({
      product_name: product_name || product.product_name,
      category_id: category_id || product.category_id,
      insurance_type: insurance_type || product.insurance_type,
      protection_period: protection_period || product.protection_period,
      applicable_people: applicable_people || product.applicable_people,
      insured_amount_range: insured_amount_range || product.insured_amount_range,
      rate_table: rate_table || product.rate_table,
      protection_scope: protection_scope || product.protection_scope,
      exemption_clause: exemption_clause || product.exemption_clause,
      insure_condition: insure_condition || product.insure_condition,
      product_status: product_status !== undefined ? product_status : product.product_status
    });
    
    res.status(200).json({ message: '商品更新成功', product });
  } catch (error) {
    res.status(500).json({ message: '商品更新失败', error });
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
    
    await product.destroy();
    
    res.status(200).json({ message: '商品删除成功' });
  } catch (error) {
    res.status(500).json({ message: '商品删除失败', error });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};