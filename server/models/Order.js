const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');
const InsuranceProduct = require('./InsuranceProduct');

const Order = sequelize.define('Order', {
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
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: InsuranceProduct,
      key: 'id'
    }
  },
  order_no: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  premium: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('待支付', '已支付', '已生效', '已退保', '已理赔'),
    defaultValue: '待支付'
  },
  insured_info: {
    type: DataTypes.JSON
  },
  payment_method: {
    type: DataTypes.STRING
  },
  payment_time: {
    type: DataTypes.DATE
  },
  effective_date: {
    type: DataTypes.DATE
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
  tableName: 'orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// 关联关系
Order.belongsTo(User, { foreignKey: 'user_id' });
Order.belongsTo(InsuranceProduct, { foreignKey: 'product_id' });

module.exports = Order;