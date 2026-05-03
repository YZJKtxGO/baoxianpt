<template>
  <div class="product-detail-container">
    <el-container>
      <el-header class="header">
        <div class="header-content">
          <div class="logo" @click="$router.push('/')">保险商城</div>
          <el-menu mode="horizontal" :default-active="activeIndex" class="header-menu">
            <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
            <el-menu-item index="2" @click="$router.push('/products')">保险产品</el-menu-item>
          </el-menu>
          <div class="header-right">
            <template v-if="!token">
              <el-button type="primary" size="small" @click="$router.push('/login')">登录</el-button>
              <el-button size="small" @click="$router.push('/register')">注册</el-button>
            </template>
            <template v-else>
              <el-button v-if="user.user_type === 2" type="warning" size="small" @click="$router.push('/admin')">
                <el-icon><Setting /></el-icon> 管理后台
              </el-button>
              <el-dropdown @command="handleUserCommand">
                <span class="user-info">
                  <el-icon><User /></el-icon>
                  {{ user.user_name }}
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                    <el-dropdown-item command="orders">我的订单</el-dropdown-item>
                    <el-dropdown-item command="claims">我的理赔</el-dropdown-item>
                    <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </div>
        </div>
      </el-header>

      <el-main class="main-content" v-loading="loading">
        <el-card v-if="product.product_id" class="product-card">
          <div class="product-header">
            <div class="product-status" :class="{'status-off': product.product_status === 0}">
              {{ product.product_status === 1 ? '在售' : '已下架' }}
            </div>
            <h1>{{ product.product_name }}</h1>
          </div>

          <el-row :gutter="40">
            <el-col :span="16">
              <el-tabs v-model="activeTab" class="product-tabs">
                <el-tab-pane label="产品介绍" name="intro">
                  <div class="tab-content">
                    <h3>基本信息</h3>
                    <el-descriptions :column="2" border>
                      <el-descriptions-item label="险种类型">{{ product.insurance_type }}</el-descriptions-item>
                      <el-descriptions-item label="保障期限">{{ product.protection_period }}</el-descriptions-item>
                      <el-descriptions-item label="适用人群">{{ product.applicable_people }}</el-descriptions-item>
                      <el-descriptions-item label="保额范围">{{ product.insured_amount_range }}</el-descriptions-item>
                    </el-descriptions>

                    <h3>保障范围</h3>
                    <div class="text-content" v-html="formatText(product.protection_scope)"></div>

                    <h3>费率表</h3>
                    <div class="text-content" v-html="formatText(product.rate_table)"></div>
                  </div>
                </el-tab-pane>
                <el-tab-pane label="投保条件" name="condition">
                  <div class="tab-content">
                    <h3>投保条件</h3>
                    <div class="text-content" v-html="formatText(product.insure_condition)"></div>
                  </div>
                </el-tab-pane>
                <el-tab-pane label="免责条款" name="exemption">
                  <div class="tab-content">
                    <h3>免责条款</h3>
                    <div class="text-content" v-html="formatText(product.exemption_clause)"></div>
                  </div>
                </el-tab-pane>
              </el-tabs>
            </el-col>

            <el-col :span="8">
              <el-card class="order-card" shadow="hover">
                <template #header>
                  <span>立即投保</span>
                </template>
                <el-form :model="orderForm" :rules="orderRules" ref="orderFormRef" label-width="100px">
                  <el-form-item label="被保险人姓名" prop="insured_name">
                    <el-input v-model="orderForm.insured_name" placeholder="请输入被保险人姓名" />
                  </el-form-item>
                  <el-form-item label="身份证号" prop="insured_id_card">
                    <el-input v-model="orderForm.insured_id_card" placeholder="请输入身份证号" maxlength="18" />
                  </el-form-item>
                  <el-form-item label="保额" prop="insured_amount">
                    <el-select v-model="orderForm.insured_amount" placeholder="请选择保额" style="width: 100%">
                      <el-option label="10万" value="100000" />
                      <el-option label="20万" value="200000" />
                      <el-option label="30万" value="300000" />
                      <el-option label="50万" value="500000" />
                      <el-option label="100万" value="1000000" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="保障期限" prop="protection_period">
                    <el-select v-model="orderForm.protection_period" placeholder="请选择保障期限" style="width: 100%">
                      <el-option label="1年" value="1年" />
                      <el-option label="3年" value="3年" />
                      <el-option label="5年" value="5年" />
                      <el-option label="终身" value="终身" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="保费">
                    <span class="premium">¥{{ calculatePremium() }}</span>
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="handleBuy" style="width: 100%" :disabled="product.product_status === 0">
                      立即投保
                    </el-button>
                  </el-form-item>
                </el-form>
              </el-card>
            </el-col>
          </el-row>
        </el-card>
        <el-empty v-else description="产品不存在" />
      </el-main>

      <el-footer class="footer">
        <p>&copy; 2024 互联网保险平台 - 保障您的美好生活</p>
      </el-footer>
    </el-container>

    <!-- 支付弹窗 -->
    <el-dialog v-model="paymentDialogVisible" title="支付订单" width="500px" :close-on-click-modal="false">
      <div class="payment-content">
        <div class="payment-info">
          <div class="info-item">
            <span class="info-label">产品名称：</span>
            <span class="info-value">{{ currentOrder.product_name }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">被保险人：</span>
            <span class="info-value">{{ currentOrder.insured_name }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">保额：</span>
            <span class="info-value">¥{{ currentOrder.insured_amount }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">保费：</span>
            <span class="info-value premium">¥{{ currentOrder.premium }}</span>
          </div>
        </div>
        <div class="payment-methods">
          <h4>选择支付方式</h4>
          <el-radio-group v-model="paymentMethod">
            <el-radio label="1">
              <div class="payment-option">
                <span class="payment-icon"><el-icon><CreditCard /></el-icon></span>
                <span class="payment-name">银行卡支付</span>
              </div>
            </el-radio>
            <el-radio label="2">
              <div class="payment-option">
                <span class="payment-icon"><el-icon><Money /></el-icon></span>
                <span class="payment-name">支付宝</span>
              </div>
            </el-radio>
            <el-radio label="3">
              <div class="payment-option">
                <span class="payment-icon"><el-icon><Coin /></el-icon></span>
                <span class="payment-name">微信支付</span>
              </div>
            </el-radio>
          </el-radio-group>
        </div>
        <div class="payment-qrcode" v-if="paymentMethod !== ''">
          <h4>支付二维码</h4>
          <div class="qrcode-container">
            <img :src="getPaymentQRCode()" alt="支付二维码" class="qrcode-image">
            <p class="qrcode-tip">请使用{{ getPaymentMethodName() }}扫描二维码支付</p>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="paymentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePayment" :loading="paymentLoading">确认支付</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Setting, CreditCard, Money, Coin } from '@element-plus/icons-vue';
import { productApi, orderApi } from '../api/api';

const router = useRouter();
const route = useRoute();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('2');
const activeTab = ref('intro');
const loading = ref(false);
const product = ref({});
const orderFormRef = ref(null);

// 支付相关状态
const paymentDialogVisible = ref(false);
const paymentLoading = ref(false);
const paymentMethod = ref('');
const currentOrder = reactive({
  product_id: '',
  product_name: '',
  insured_name: '',
  insured_id_card: '',
  insured_amount: '',
  premium: '',
  effective_time: null,
  expire_time: null
});

const orderForm = reactive({
  insured_name: '',
  insured_id_card: '',
  insured_amount: '',
  protection_period: ''
});

const orderRules = {
  insured_name: [
    { required: true, message: '请输入被保险人姓名', trigger: 'blur' }
  ],
  insured_id_card: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/, message: '请输入正确的身份证号格式', trigger: 'blur' }
  ],
  insured_amount: [
    { required: true, message: '请选择保额', trigger: 'change' }
  ],
  protection_period: [
    { required: true, message: '请选择保障期限', trigger: 'change' }
  ]
};

const handleUserCommand = (command) => {
  switch (command) {
    case 'profile':
      router.push('/profile');
      break;
    case 'orders':
      router.push('/orders');
      break;
    case 'claims':
      router.push('/claims');
      break;
    case 'logout':
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      ElMessage.success('退出登录成功');
      router.push('/login');
      break;
  }
};

const formatText = (text) => {
  if (!text) return '';
  return text.replace(/\n/g, '<br>');
};

const calculatePremium = () => {
  if (!orderForm.insured_amount) return '0.00';
  const amount = parseFloat(orderForm.insured_amount);
  return (amount * 0.01).toFixed(2);
};

const handleBuy = async () => {
  if (!token) {
    ElMessage.warning('请先登录');
    router.push('/login');
    return;
  }

  if (!orderFormRef.value) return;

  await orderFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const effectiveTime = new Date();
        const expireTime = new Date();
        if (orderForm.protection_period === '1年') {
          expireTime.setFullYear(expireTime.getFullYear() + 1);
        } else if (orderForm.protection_period === '3年') {
          expireTime.setFullYear(expireTime.getFullYear() + 3);
        } else if (orderForm.protection_period === '5年') {
          expireTime.setFullYear(expireTime.getFullYear() + 5);
        } else {
          expireTime.setFullYear(expireTime.getFullYear() + 100);
        }

        // 保存订单数据，但不立即创建订单
        Object.assign(currentOrder, {
          product_id: product.value.product_id,
          insured_name: orderForm.insured_name,
          insured_id_card: orderForm.insured_id_card,
          insured_amount: orderForm.insured_amount,
          premium: calculatePremium(),
          effective_time: effectiveTime,
          expire_time: expireTime,
          product_name: product.value.product_name
        });
        
        // 打开支付弹窗
        paymentDialogVisible.value = true;
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '订单创建失败');
      }
    }
  });
};

// 获取支付二维码
const getPaymentQRCode = () => {
  const paymentMethods = {
    '1': 'bank card payment qr code',
    '2': 'alipay qr code',
    '3': 'wechat pay qr code'
  };
  const prompt = paymentMethods[paymentMethod.value] || 'payment qr code';
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=square`;
};

// 获取支付方式名称
const getPaymentMethodName = () => {
  const paymentMethods = {
    '1': '银行卡',
    '2': '支付宝',
    '3': '微信'
  };
  return paymentMethods[paymentMethod.value] || '';
};

// 处理支付
const handlePayment = async () => {
  if (!paymentMethod.value) {
    ElMessage.warning('请选择支付方式');
    return;
  }

  paymentLoading.value = true;
  try {
    // 模拟支付过程
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 创建订单
    const res = await orderApi.createOrder({
      product_id: currentOrder.product_id,
      insured_name: currentOrder.insured_name,
      insured_id_card: currentOrder.insured_id_card,
      insured_amount: currentOrder.insured_amount,
      premium: currentOrder.premium,
      effective_time: currentOrder.effective_time,
      expire_time: currentOrder.expire_time,
      pay_type: parseInt(paymentMethod.value)
    });

    if (res.message === '订单创建成功') {
      ElMessage.success('支付成功，订单创建成功');
      paymentDialogVisible.value = false;
      // 跳转到订单详情页
      router.push(`/order/${res.order.order_id}`);
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '支付失败');
  } finally {
    paymentLoading.value = false;
  }
};

const fetchProduct = async () => {
  loading.value = true;
  try {
    const res = await productApi.getProductById(route.params.id);
    product.value = res.product || {};
  } catch (error) {
    console.error('获取产品详情失败', error);
    ElMessage.error('获取产品详情失败');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchProduct();
  if (token && user.user_name) {
    orderForm.insured_name = user.user_name;
    if (user.id_card) {
      orderForm.insured_id_card = user.id_card;
    }
  }
});
</script>

<style scoped>
.product-detail-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 0;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  height: 100%;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  cursor: pointer;
  margin-right: 50px;
}

.header-menu {
  flex: 1;
  border-bottom: none;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  color: #409EFF;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.product-card {
  padding: 20px;
}

.product-header {
  position: relative;
  margin-bottom: 30px;
}

.product-header h1 {
  margin: 0;
  color: #303133;
  font-size: 28px;
}

.product-status {
  position: absolute;
  top: 5px;
  right: 10px;
  background-color: #67C23A;
  color: #fff;
  padding: 2px 10px;
  border-radius: 3px;
  font-size: 12px;
}

.product-status.status-off {
  background-color: #909399;
}

.product-tabs {
  margin-top: 20px;
}

.tab-content {
  padding: 20px;
}

.tab-content h3 {
  margin: 20px 0 15px;
  color: #303133;
  font-size: 18px;
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}

.tab-content h3:first-child {
  margin-top: 0;
}

.text-content {
  color: #606266;
  line-height: 1.8;
  font-size: 14px;
}

.order-card {
  position: sticky;
  top: 20px;
}

.premium {
  color: #F56C6C;
  font-size: 24px;
  font-weight: bold;
}

.footer {
  background-color: #303133;
  color: #fff;
  text-align: center;
  padding: 20px;
  margin-top: 50px;
}

.footer p {
  margin: 0;
}

/* 支付弹窗样式 */
.payment-content {
  padding: 20px 0;
}

.payment-info {
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  color: #606266;
  font-size: 14px;
}

.info-value {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

.payment-methods {
  margin-bottom: 20px;
}

.payment-methods h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.3s;
}

.payment-option:hover {
  border-color: #409EFF;
  background-color: #ecf5ff;
}

.payment-icon {
  font-size: 20px;
  color: #409EFF;
}

.payment-name {
  font-size: 14px;
  color: #303133;
}

.payment-qrcode {
  margin-top: 20px;
}

.payment-qrcode h4 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  text-align: center;
}

.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.qrcode-image {
  width: 200px;
  height: 200px;
  margin-bottom: 15px;
}

.qrcode-tip {
  color: #606266;
  font-size: 14px;
  margin: 0;
  text-align: center;
}
</style>