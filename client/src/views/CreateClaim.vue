<template>
  <div class="create-claim">
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <h1>互联网保险平台</h1>
        </div>
        <div class="header-right">
          <el-dropdown>
            <span class="user-info">
              {{ user?.username }}
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item><router-link to="/">首页</router-link></el-breadcrumb-item>
          <el-breadcrumb-item><router-link to="/claims">理赔管理</router-link></el-breadcrumb-item>
          <el-breadcrumb-item>申请理赔</el-breadcrumb-item>
        </el-breadcrumb>
        <el-card class="claim-card">
          <template #header>
            <div class="claim-header">
              <h2>申请理赔</h2>
            </div>
          </template>
          <el-form :model="claimForm" :rules="rules" ref="claimForm" label-width="100px">
            <el-form-item label="选择订单" prop="order_id">
              <el-select v-model="claimForm.order_id" placeholder="请选择订单">
                <el-option v-for="order in orders" :key="order._id" :label="order.order_no + ' - ' + order.product_id?.name" :value="order._id" />
              </el-select>
            </el-form-item>
            <el-form-item label="理赔金额" prop="claim_amount">
              <el-input v-model.number="claimForm.claim_amount" placeholder="请输入理赔金额" />
            </el-form-item>
            <el-form-item label="出险时间" prop="accident_info.time">
              <el-date-picker v-model="claimForm.accident_info.time" type="datetime" placeholder="请选择出险时间" style="width: 100%" />
            </el-form-item>
            <el-form-item label="出险地点" prop="accident_info.location">
              <el-input v-model="claimForm.accident_info.location" placeholder="请输入出险地点" />
            </el-form-item>
            <el-form-item label="出险原因" prop="accident_info.reason">
              <el-input v-model="claimForm.accident_info.reason" placeholder="请输入出险原因" />
            </el-form-item>
            <el-form-item label="出险经过" prop="accident_info.process">
              <el-input v-model="claimForm.accident_info.process" type="textarea" placeholder="请输入出险经过" rows="4" />
            </el-form-item>
            <el-form-item label="理赔材料">
              <el-upload
                class="upload-demo"
                action="#"
                :on-change="handleFileChange"
                :auto-upload="false"
                multiple
              >
                <el-button type="primary">
                  <el-icon><upload /></el-icon>
                  选择文件
                </el-button>
                <template #tip>
                  <div class="el-upload__tip">
                    请上传理赔材料，支持多文件上传
                  </div>
                </template>
              </el-upload>
              <el-list v-if="claimForm.materials.length > 0">
                <el-list-item v-for="(material, index) in claimForm.materials" :key="index">
                  {{ material }}
                  <el-button type="danger" size="small" @click="removeMaterial(index)">删除</el-button>
                </el-list-item>
              </el-list>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSubmit">提交理赔</el-button>
              <el-button @click="$router.push('/claims')">取消</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { claimApi, orderApi } from '../api/api';
import { ArrowDown, Upload } from '@element-plus/icons-vue';

const router = useRouter();
const orders = ref([]);
const user = ref(JSON.parse(localStorage.getItem('user')));

const claimForm = reactive({
  order_id: '',
  claim_amount: '',
  accident_info: {
    time: '',
    location: '',
    reason: '',
    process: ''
  },
  materials: []
});

const rules = {
  order_id: [
    { required: true, message: '请选择订单', trigger: 'blur' }
  ],
  claim_amount: [
    { required: true, message: '请输入理赔金额', trigger: 'blur' },
    { type: 'number', message: '请输入正确的金额', trigger: 'blur' }
  ],
  'accident_info.time': [
    { required: true, message: '请选择出险时间', trigger: 'blur' }
  ],
  'accident_info.location': [
    { required: true, message: '请输入出险地点', trigger: 'blur' }
  ],
  'accident_info.reason': [
    { required: true, message: '请输入出险原因', trigger: 'blur' }
  ],
  'accident_info.process': [
    { required: true, message: '请输入出险经过', trigger: 'blur' }
  ]
};

const claimFormRef = ref(null);

// 获取订单列表
const getOrders = async () => {
  try {
    const res = await orderApi.getOrders();
    // 只显示已生效的订单
    orders.value = res.orders.filter(order => order.status === '已生效');
  } catch (error) {
    ElMessage.error('获取订单列表失败');
  }
};

// 处理文件上传
const handleFileChange = (file) => {
  claimForm.materials.push(file.name);
};

// 删除材料
const removeMaterial = (index) => {
  claimForm.materials.splice(index, 1);
};

// 提交理赔
const handleSubmit = async () => {
  if (!claimFormRef.value) return;
  
  await claimFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const res = await claimApi.createClaim(claimForm);
        if (res.message === '理赔申请成功') {
          ElMessage.success('理赔申请成功');
          router.push('/claims');
        }
      } catch (error) {
        ElMessage.error('理赔申请失败');
      }
    }
  });
};

// 退出登录
const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  router.push('/login');
};

// 页面加载时获取订单列表
onMounted(() => {
  getOrders();
});
</script>

<style scoped>
.create-claim {
  width: 100%;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #409EFF;
  color: white;
  padding: 0 20px;
  height: 60px;
}

.header-left h1 {
  margin: 0;
  font-size: 20px;
}

.user-info {
  color: white;
  cursor: pointer;
}

.claim-card {
  margin-top: 20px;
}

.claim-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.claim-header h2 {
  margin: 0;
  font-size: 18px;
}
</style>