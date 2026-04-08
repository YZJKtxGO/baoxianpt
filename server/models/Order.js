const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InsuranceProduct',
    required: true
  },
  order_no: {
    type: String,
    required: true,
    unique: true
  },
  premium: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['待支付', '已支付', '已生效', '已退保', '已理赔'],
    default: '待支付'
  },
  insured_info: {
    type: Object,
    required: true
  },
  payment_method: {
    type: String
  },
  payment_time: {
    type: Date
  },
  effective_date: {
    type: Date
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

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;