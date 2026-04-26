const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const InsuranceProduct = sequelize.define('InsuranceProduct', {
  product_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  product_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  category_id: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  insurance_type: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  protection_period: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  applicable_people: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  insured_amount_range: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  rate_table: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  protection_scope: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  exemption_clause: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  insure_condition: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  product_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '产品状态：1-上架，0-下架'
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
  tableName: 't_insurance_product',
  timestamps: true,
  createdAt: 'create_time',
  updatedAt: 'update_time'
});

module.exports = InsuranceProduct;