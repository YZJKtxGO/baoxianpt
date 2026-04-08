const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const InsuranceProduct = sequelize.define('InsuranceProduct', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  period: {
    type: DataTypes.STRING,
    allowNull: false
  },
  people: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  terms: {
    type: DataTypes.TEXT
  },
  coverage: {
    type: DataTypes.TEXT
  },
  exclusions: {
    type: DataTypes.TEXT
  },
  rate_table: {
    type: DataTypes.TEXT
  },
  status: {
    type: DataTypes.ENUM('上架', '下架'),
    defaultValue: '上架'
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
  tableName: 'insurance_products',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = InsuranceProduct;