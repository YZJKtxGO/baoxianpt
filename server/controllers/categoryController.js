const Category = require('../models/t_category');

// 获取分类列表
const getCategories = async (req, res) => {
  try {
    const { status } = req.query;
    const where = {};
    
    if (status !== undefined) {
      where.status = status;
    }
    
    const categories = await Category.findAll({
      where,
      order: [['sort_order', 'ASC']]
    });
    
    res.status(200).json({ categories });
  } catch (error) {
    res.status(500).json({ message: '获取分类列表失败', error });
  }
};

// 获取分类详情
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByPk(id);
    
    if (!category) {
      return res.status(404).json({ message: '分类不存在' });
    }
    
    res.status(200).json({ category });
  } catch (error) {
    res.status(500).json({ message: '获取分类详情失败', error });
  }
};

// 创建分类（管理员）
const createCategory = async (req, res) => {
  try {
    const {
      category_name,
      description,
      icon,
      color,
      sort_order,
      status
    } = req.body;
    
    const newCategory = await Category.create({
      category_name,
      description,
      icon,
      color,
      sort_order: sort_order || 0,
      status: status !== undefined ? status : 1
    });
    
    res.status(201).json({ message: '分类创建成功', category: newCategory });
  } catch (error) {
    res.status(500).json({ message: '分类创建失败', error });
  }
};

// 更新分类（管理员）
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      category_name,
      description,
      icon,
      color,
      sort_order,
      status
    } = req.body;
    
    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ message: '分类不存在' });
    }
    
    // 更新信息
    await category.update({
      category_name: category_name || category.category_name,
      description: description !== undefined ? description : category.description,
      icon: icon !== undefined ? icon : category.icon,
      color: color !== undefined ? color : category.color,
      sort_order: sort_order !== undefined ? sort_order : category.sort_order,
      status: status !== undefined ? status : category.status
    });
    
    res.status(200).json({ message: '分类更新成功', category });
  } catch (error) {
    res.status(500).json({ message: '分类更新失败', error });
  }
};

// 删除分类（管理员）
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ message: '分类不存在' });
    }
    
    await category.destroy();
    
    res.status(200).json({ message: '分类删除成功' });
  } catch (error) {
    res.status(500).json({ message: '分类删除失败', error });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};