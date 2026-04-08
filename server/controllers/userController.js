const User = require('../models/User');
const jwt = require('jsonwebtoken');

// 注册
const register = async (req, res) => {
  try {
    const { username, password, phone, email } = req.body;
    
    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ message: '用户名已存在' });
    }
    
    // 检查手机号是否已存在
    const existingPhone = await User.findOne({ where: { phone } });
    if (existingPhone) {
      return res.status(400).json({ message: '手机号已存在' });
    }
    
    // 创建新用户
    const newUser = await User.create({
      username,
      password,
      phone,
      email
    });
    
    res.status(201).json({ message: '注册成功' });
  } catch (error) {
    res.status(500).json({ message: '注册失败', error });
  }
};

// 登录
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 查找用户
    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(400).json({ message: '用户名或密码错误' });
    }
    
    // 验证密码
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: '用户名或密码错误' });
    }
    
    // 生成token
    const token = jwt.sign({
      id: user.id,
      username: user.username,
      role: user.role
    }, 'secret_key', { expiresIn: '7d' });
    
    res.status(200).json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        phone: user.phone,
        email: user.email,
        role: user.role,
        real_name: user.real_name,
        id_card: user.id_card,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: '登录失败', error });
  }
};

// 获取个人信息
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    res.status(200).json({
      user: {
        id: user.id,
        username: user.username,
        phone: user.phone,
        email: user.email,
        role: user.role,
        real_name: user.real_name,
        id_card: user.id_card,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: '获取个人信息失败', error });
  }
};

// 更新个人信息
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { phone, email, real_name, id_card } = req.body;
    
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 更新信息
    await user.update({
      phone: phone || user.phone,
      email: email || user.email,
      real_name: real_name || user.real_name,
      id_card: id_card || user.id_card
    });
    
    res.status(200).json({ message: '更新成功', user });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error });
  }
};

// 获取用户列表（管理员）
const getUserList = async (req, res) => {
  try {
    const users = await User.findAll();
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ message: '获取用户列表失败', error });
  }
};

// 更新用户状态（管理员）
const updateUserStatus = async (req, res) => {
  try {
    const { userId, status } = req.body;
    
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    await user.update({ status });
    
    res.status(200).json({ message: '更新成功', user });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error });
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