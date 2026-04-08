const mongoose = require('mongoose');

const riskRuleSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['核保', '理赔'],
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  condition: {
    type: Object,
    required: true
  },
  action: {
    type: String,
    required: true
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

const RiskRule = mongoose.model('RiskRule', riskRuleSchema);

module.exports = RiskRule;