const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    unique: true
  },
  role: {
    type: String,
    enum: ['普通用户', '管理员', '核保员', '理赔员'],
    default: '普通用户'
  },
  real_name: {
    type: String
  },
  id_card: {
    type: String
  },
  status: {
    type: String,
    enum: ['正常', '禁用'],
    default: '正常'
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

// 密码加密
userSchema.pre('save', function(next) {
  const bcrypt = require('bcrypt');
  const saltRounds = 10;
  if (this.isModified('password')) {
    bcrypt.hash(this.password, saltRounds, (err, hash) => {
      if (err) return next(err);
      this.password = hash;
      next();
    });
  } else {
    next();
  }
});

// 验证密码
userSchema.methods.comparePassword = function(password, callback) {
  const bcrypt = require('bcrypt');
  bcrypt.compare(password, this.password, (err, isMatch) => {
    if (err) return callback(err);
    callback(null, isMatch);
  });
};

const User = mongoose.model('User', userSchema);

module.exports = User;