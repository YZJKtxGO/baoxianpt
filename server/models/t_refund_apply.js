const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const RefundApply = sequelize.define('RefundApply', {
  refund_apply_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  apply_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  refund_premium: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  refund_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '退保状态：1-待审核，2-审核中，3-已通过，4-已拒绝'
  },
  audit_opinion: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  audit_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  refund_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  refund_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  order_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 't_order',
      key: 'order_id'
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
  tableName: 't_refund_apply',
  timestamps: true,
  createdAt: 'apply_time',
  updatedAt: 'update_time'
});

const Order = require('./t_order');
const User = require('./t_user');

RefundApply.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
RefundApply.belongsTo(User, { foreignKey: 'policy_holder_id', as: 'policyHolder' });

module.exports = RefundApply;