const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');
const Order = require('./Order');

const Claim = sequelize.define('Claim', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Order,
      key: 'id'
    }
  },
  claim_no: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  claim_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('待审核', '审核中', '已通过', '已拒绝'),
    defaultValue: '待审核'
  },
  accident_info: {
    type: DataTypes.JSON
  },
  materials: {
    type: DataTypes.JSON
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'claims',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// 关联关系
Claim.belongsTo(User, { foreignKey: 'user_id' });
Claim.belongsTo(Order, { foreignKey: 'order_id' });

module.exports = Claim;