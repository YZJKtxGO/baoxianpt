const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return res.status(401).json({ message: '未提供token' });
    }
    
    const token = authHeader.replace('Bearer ', '');
    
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
  if (req.user.user_type !== 2) {
    return res.status(403).json({ message: '权限不足' });
  }
  next();
};

// 核保员权限验证
const underwriterAuth = (req, res, next) => {
  if (req.user.user_type !== 3 && req.user.user_type !== 2) {
    return res.status(403).json({ message: '权限不足' });
  }
  next();
};

// 理赔员权限验证
const claimsAuth = (req, res, next) => {
  if (req.user.user_type !== 4 && req.user.user_type !== 2) {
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