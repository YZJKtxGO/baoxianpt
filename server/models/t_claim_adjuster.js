const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const ClaimAdjuster = sequelize.define('ClaimAdjuster', {
  employee_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  entry_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  detail_info: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 't_claim_adjuster',
  timestamps: true,
  createdAt: false,
  updatedAt: false
});

module.exports = ClaimAdjuster;