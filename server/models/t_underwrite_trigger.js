const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const UnderwriteTrigger = sequelize.define('UnderwriteTrigger', {
  rel_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  trigger_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '触发状态：1-待处理，2-已处理，3-已忽略'
  },
  trigger_reason: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  create_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  order_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 't_order',
      key: 'order_id'
    }
  },
  rule_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 't_risk_rule',
      key: 'rule_id'
    }
  }
}, {
  tableName: 't_underwrite_trigger',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: false
});

module.exports = UnderwriteTrigger;