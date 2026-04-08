const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization').replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: '未提供token' });
    }
    
    const decoded = jwt.verify(token, 'secret_key');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: '无效的token' });
  }
};

// 管理员权限验证
const adminAuth = (req, res, next) => {
  if (req.user.role !== '管理员') {
    return res.status(403).json({ message: '权限不足' });
  }
  next();
};

// 核保员权限验证
const underwriterAuth = (req, res, next) => {
  if (req.user.role !== '核保员' && req.user.role !== '管理员') {
    return res.status(403).json({ message: '权限不足' });
  }
  next();
};

// 理赔员权限验证
const claimsAuth = (req, res, next) => {
  if (req.user.role !== '理赔员' && req.user.role !== '管理员') {
    return res.status(403).json({ message: '权限不足' });
  }
  next();
};

module.exports = {
  auth,
  adminAuth,
  underwriterAuth,
  claimsAuth
};