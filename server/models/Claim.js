const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  order_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  claim_no: {
    type: String,
    required: true,
    unique: true
  },
  claim_amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['待审核', '审核中', '已通过', '已拒绝'],
    default: '待审核'
  },
  accident_info: {
    type: Object,
    required: true
  },
  materials: {
    type: Array,
    default: []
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

const Claim = mongoose.model('Claim', claimSchema);

module.exports = Claim;