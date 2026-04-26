const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Claim = sequelize.define('Claim', {
  claim_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  accident_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  accident_reason: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  claim_amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  pay_amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true
  },
  claim_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '理赔状态：1-待审核，2-审核中，3-已通过，4-已拒绝'
  },
  reject_reason: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  claim_material_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  apply_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  close_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  create_by: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  update_by: {
    type: DataTypes.BIGINT,
    allowNull: true
  },
  order_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 't_order',
      key: 'order_id'
    }
  }
}, {
  tableName: 't_claim',
  timestamps: true,
  createdAt: 'apply_time',
  updatedAt: 'update_time'
});

const Order = require('./t_order');
const User = require('./t_user');

Claim.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Claim.belongsTo(User, { foreignKey: 'create_by', as: 'creator' });

module.exports = Claim;