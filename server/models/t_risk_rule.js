const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const RiskRule = sequelize.define('RiskRule', {
  rule_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  rule_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  rule_type: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '规则类型：1-核保规则，2-理赔规则'
  },
  rule_condition: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  rule_action: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  rule_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '规则状态：1-启用，0-禁用'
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
  }
}, {
  tableName: 't_risk_rule',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time'
});

module.exports = RiskRule;