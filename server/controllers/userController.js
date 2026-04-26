const User = require('../models/t_user');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');

// 注册
const register = async (req, res) => {
  try {
    const { user_phone, user_name, user_password, email } = req.body;
    
    // 检查手机号是否已存在
    const existingPhone = await User.findOne({ where: { user_phone } });
    if (existingPhone) {
      return res.status(400).json({ message: '手机号已存在' });
    }
    
    // 检查身份证号是否已存在
    const { id_card } = req.body;
    if (id_card) {
      const existingIdCard = await User.findOne({ where: { id_card } });
      if (existingIdCard) {
        return res.status(400).json({ message: '身份证号已存在' });
      }
    }
    
    // 创建新用户
    const newUser = await User.create({
      user_phone,
      user_name,
      user_password,
      id_card: id_card || '',
      email,
      user_type: 1,
      real_name_auth_status: 0
    });
    
    res.status(201).json({ message: '注册成功' });
  } catch (error) {
    res.status(500).json({ message: '注册失败', error });
  }
};

// 登录
const login = async (req, res) => {
  try {
    const { user_phone, user_password } = req.body;
    
    // 查找用户
    const user = await User.findOne({ where: { user_phone } });
    if (!user) {
      return res.status(400).json({ message: '手机号或密码错误' });
    }
    
    // 验证密码
    const isMatch = await user.comparePassword(user_password);
    if (!isMatch) {
      return res.status(400).json({ message: '手机号或密码错误' });
    }
    
    // 生成token
    const token = jwt.sign({
      user_id: user.user_id,
      user_phone: user.user_phone,
      user_type: user.user_type
    }, 'secret_key', { expiresIn: '7d' });
    
    res.status(200).json({
      message: '登录成功',
      token,
      user: {
        user_id: user.user_id,
        user_phone: user.user_phone,
        user_name: user.user_name,
        user_type: user.user_type,
        real_name_auth_status: user.real_name_auth_status,
        id_card: user.id_card,
        address: user.address,
        email: user.email,
        register_time: user.register_time
      }
    });
  } catch (error) {
    res.status(500).json({ message: '登录失败', error });
  }
};

// 获取个人信息
const getProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    res.status(200).json({
      user: {
        user_id: user.user_id,
        user_phone: user.user_phone,
        user_name: user.user_name,
        user_type: user.user_type,
        real_name_auth_status: user.real_name_auth_status,
        id_card: user.id_card,
        address: user.address,
        email: user.email,
        register_time: user.register_time
      }
    });
  } catch (error) {
    res.status(500).json({ message: '获取个人信息失败', error });
  }
};

// 更新个人信息
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { user_name, id_card, address, email } = req.body;
    
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 更新信息
    await user.update({
      user_name: user_name || user.user_name,
      id_card: id_card || user.id_card,
      address: address || user.address,
      email: email || user.email
    });
    
    res.status(200).json({ message: '更新成功', user });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error });
  }
};

// 获取用户列表（管理员）
const getUserList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, keyword, user_type } = req.query;
    const offset = (page - 1) * pageSize;

    const where = {};
    if (keyword) {
      where[Op.or] = [
        { user_name: { [Op.like]: `%${keyword}%` } },
        { user_phone: { [Op.like]: `%${keyword}%` } }
      ];
    }
    if (user_type) {
      where.user_type = user_type;
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      limit: parseInt(pageSize),
      offset: offset
    });

    res.status(200).json({ list: rows, total: count });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    res.status(500).json({ message: '获取用户列表失败', error: error.message });
  }
};

// 更新用户状态（管理员）
const updateUserStatus = async (req, res) => {
  try {
    const userId = req.params.id;
    const { user_type, real_name_auth_status, user_name, id_card, email, status } = req.body;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    await user.update({
      user_name: user_name !== undefined ? user_name : user.user_name,
      id_card: id_card !== undefined ? id_card : user.id_card,
      email: email !== undefined ? email : user.email,
      user_type: user_type !== undefined ? user_type : user.user_type,
      real_name_auth_status: real_name_auth_status !== undefined ? real_name_auth_status : user.real_name_auth_status,
      status: status !== undefined ? status : user.status
    });

    res.status(200).json({ message: '更新成功', user });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error: error.message });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  getUserList,
  updateUserStatus
};