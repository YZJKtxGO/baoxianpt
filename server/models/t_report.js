const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Report = sequelize.define('Report', {
  case_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  case_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  case_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '案件状态：1-待处理，2-处理中，3-已结案，4-已取消'
  },
  order_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 't_order',
      key: 'order_id'
    }
  },
  claim_id: {
    type: DataTypes.BIGINT,
    allowNull: true,
    references: {
      model: 't_claim',
      key: 'claim_id'
    }
  }
}, {
  tableName: 't_report',
  timestamps: true,
  createdAt: 'case_time',
  updatedAt: false
});

module.exports = Report;