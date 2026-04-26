const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Underwriter = sequelize.define('Underwriter', {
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
  tableName: 't_underwriter',
  timestamps: true,
  createdAt: false,
  updatedAt: false
});

module.exports = Underwriter;