const mongoose = require('mongoose');

const insuranceProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  period: {
    type: String,
    required: true
  },
  people: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  terms: {
    type: String
  },
  coverage: {
    type: String
  },
  exclusions: {
    type: String
  },
  rate_table: {
    type: String
  },
  status: {
    type: String,
    enum: ['上架', '下架'],
    default: '上架'
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

const InsuranceProduct = mongoose.model('InsuranceProduct', insuranceProductSchema);

module.exports = InsuranceProduct;