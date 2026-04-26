const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  user_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  user_phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  user_name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  user_password: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  user_type: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '用户类型：1-普通用户，2-管理员，3-核保员，4-理赔员'
  },
  real_name_auth_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '实名认证状态：0-未认证，1-已认证'
  },
  id_card: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  address: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  register_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 't_user',
  timestamps: true,
  createdAt: 'register_time',
  updatedAt: 'update_time'
});

// 密码加密
User.beforeCreate(async (user) => {
  const bcrypt = require('bcrypt');
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(user.user_password, saltRounds);
  user.user_password = hashedPassword;
});

User.beforeUpdate(async (user) => {
  if (user.changed('user_password')) {
    const bcrypt = require('bcrypt');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(user.user_password, saltRounds);
    user.user_password = hashedPassword;
  }
});

// 验证密码
User.prototype.comparePassword = async function(password) {
  const bcrypt = require('bcrypt');
  return await bcrypt.compare(password, this.user_password);
};

module.exports = User;