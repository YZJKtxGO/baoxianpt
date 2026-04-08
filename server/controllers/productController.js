const InsuranceProduct = require('../models/InsuranceProduct');

// 获取商品列表
const getProducts = async (req, res) => {
  try {
    const { category, period, people } = req.query;
    const where = {};
    
    // 筛选条件
    if (category) where.category = category;
    if (period) where.period = period;
    if (people) where.people = people;
    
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
    const { name, category, price, period, people, description, terms, coverage, exclusions, rate_table } = req.body;
    
    const newProduct = await InsuranceProduct.create({
      name,
      category,
      price,
      period,
      people,
      description,
      terms,
      coverage,
      exclusions,
      rate_table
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
    const { name, category, price, period, people, description, terms, coverage, exclusions, rate_table, status } = req.body;
    
    const product = await InsuranceProduct.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: '商品不存在' });
    }
    
    // 更新信息
    await product.update({
      name: name || product.name,
      category: category || product.category,
      price: price || product.price,
      period: period || product.period,
      people: people || product.people,
      description: description || product.description,
      terms: terms || product.terms,
      coverage: coverage || product.coverage,
      exclusions: exclusions || product.exclusions,
      rate_table: rate_table || product.rate_table,
      status: status || product.status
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