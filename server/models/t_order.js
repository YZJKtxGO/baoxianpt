const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Order = sequelize.define('Order', {
  order_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  insured_name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  insured_id_card: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  insured_amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  premium: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  effective_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  expire_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  order_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '订单状态：1-待支付，2-已支付，3-已生效，4-已退保，5-已理赔'
  },
  pay_type: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '支付方式：1-微信，2-支付宝，3-银行卡'
  },
  pay_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  create_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  update_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  product_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 't_insurance_product',
      key: 'product_id'
    }
  },
  policy_holder_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 't_user',
      key: 'user_id'
    }
  }
}, {
  tableName: 't_order',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time'
});

const InsuranceProduct = require('./t_insurance_product');
const User = require('./t_user');

Order.belongsTo(InsuranceProduct, { foreignKey: 'product_id', as: 'product' });
Order.belongsTo(User, { foreignKey: 'policy_holder_id', as: 'policyHolder' });

module.exports = Order;