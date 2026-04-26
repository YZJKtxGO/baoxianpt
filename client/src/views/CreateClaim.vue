<template>
  <div class="create-claim-container">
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

      <el-main class="main-content">
        <el-card class="form-card">
          <template #header>
            <span>申请理赔</span>
          </template>
          <el-form :model="claimForm" :rules="rules" ref="claimFormRef" label-width="120px">
            <el-form-item label="订单号" prop="order_id">
              <el-select
                v-model="claimForm.order_id"
                placeholder="请选择订单"
                style="width: 100%"
                @change="handleOrderChange"
              >
                <el-option
                  v-for="order in validOrders"
                  :key="order.order_id"
                  :label="`订单号: ${order.order_id} - ${order.InsuranceProduct?.product_name || '产品'}`"
                  :value="order.order_id"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="出险时间" prop="accident_time">
              <el-date-picker
                v-model="claimForm.accident_time"
                type="datetime"
                placeholder="请选择出险时间"
                style="width: 100%"
                :disabled-date="disabledDate"
              />
            </el-form-item>

            <el-form-item label="出险原因" prop="accident_reason">
              <el-input
                v-model="claimForm.accident_reason"
                type="textarea"
                :rows="4"
                placeholder="请详细描述出险原因"
              />
            </el-form-item>

            <el-form-item label="理赔金额" prop="claim_amount">
              <el-input-number
                v-model="claimForm.claim_amount"
                :min="0"
                :precision="2"
                :controls="false"
                placeholder="请输入理赔金额"
                style="width: 100%"
              />
            </el-form-item>

            <el-form-item label="理赔材料">
              <el-upload
                action="#"
                :auto-upload="false"
                :limit="5"
                :file-list="fileList"
                accept=".jpg,.jpeg,.png,.pdf"
              >
                <el-button type="primary" size="small">上传材料</el-button>
                <template #tip>
                  <div class="el-upload__tip">支持jpg、png、pdf格式，最多上传5个文件</div>
                </template>
              </el-upload>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleSubmit" :loading="loading">提交申请</el-button>
              <el-button @click="handleBack">返回</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-main>

      <el-footer class="footer">
        <p>&copy; 2024 互联网保险平台 - 保障您的美好生活</p>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Setting } from '@element-plus/icons-vue';
import { claimApi, orderApi } from '../api/api';

const router = useRouter();
const route = useRoute();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('1');
const loading = ref(false);
const claimFormRef = ref(null);
const validOrders = ref([]);
const fileList = ref([]);

const claimForm = reactive({
  order_id: '',
  accident_time: '',
  accident_reason: '',
  claim_amount: null,
  claim_material_url: ''
});

const rules = {
  order_id: [
    { required: true, message: '请选择订单', trigger: 'change' }
  ],
  accident_time: [
    { required: true, message: '请选择出险时间', trigger: 'change' }
  ],
  accident_reason: [
    { required: true, message: '请输入出险原因', trigger: 'blur' },
    { min: 10, message: '出险原因至少10个字符', trigger: 'blur' }
  ],
  claim_amount: [
    { required: true, message: '请输入理赔金额', trigger: 'blur' }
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

const disabledDate = (date) => {
  return date > new Date();
};

const handleOrderChange = (orderId) => {
  const order = validOrders.value.find(o => o.order_id === orderId);
  if (order) {
    claimForm.claim_amount = order.insured_amount;
  }
};

const handleSubmit = async () => {
  if (!claimFormRef.value) return;

  await claimFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const res = await claimApi.createClaim({
          order_id: claimForm.order_id,
          accident_time: claimForm.accident_time,
          accident_reason: claimForm.accident_reason,
          claim_amount: claimForm.claim_amount,
          claim_material_url: claimForm.claim_material_url
        });

        if (res.message === '理赔申请成功') {
          ElMessage.success('理赔申请提交成功');
          router.push('/claims');
        }
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '理赔申请提交失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleBack = () => {
  router.back();
};

const fetchValidOrders = async () => {
  try {
    const res = await orderApi.getOrders({ order_status: 3, page: 1, pageSize: 100 });
    validOrders.value = res.orders || [];
  } catch (error) {
    console.error('获取订单列表失败', error);
  }
};

onMounted(() => {
  if (!token) {
    ElMessage.warning('请先登录');
    router.push('/login');
    return;
  }
  fetchValidOrders();
  if (route.query.order_id) {
    claimForm.order_id = parseInt(route.query.order_id);
    handleOrderChange(claimForm.order_id);
  }
});
</script>

<style scoped>
.create-claim-container {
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
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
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
</style>