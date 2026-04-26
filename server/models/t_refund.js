const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Refund = sequelize.define('Refund', {
  refund_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  refund_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  refund_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '退保状态：1-退款中，2-已退款，3-退款失败'
  },
  refund_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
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
  tableName: 't_refund',
  timestamps: true,
  createdAt: 'refund_time',
  updatedAt: false
});

module.exports = Refund;