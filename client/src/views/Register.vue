<template>
  <div class="register-container">
    <el-card class="register-card">
      <template #header>
        <div class="register-header">
          <h2>互联网保险平台</h2>
          <p>用户注册</p>
        </div>
      </template>
      <el-form :model="registerForm" :rules="rules" ref="registerFormRef" label-width="80px">
        <el-form-item label="手机号" prop="user_phone">
          <el-input v-model="registerForm.user_phone" placeholder="请输入手机号" maxlength="11" />
        </el-form-item>
        <el-form-item label="用户姓名" prop="user_name">
          <el-input v-model="registerForm.user_name" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="密码" prop="user_password">
          <el-input v-model="registerForm.user_password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirm_password">
          <el-input v-model="registerForm.confirm_password" type="password" placeholder="请确认密码" show-password />
        </el-form-item>
        <el-form-item label="身份证号" prop="id_card">
          <el-input v-model="registerForm.id_card" placeholder="请输入身份证号" maxlength="18" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="registerForm.email" placeholder="请输入邮箱（选填）" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleRegister" style="width: 100%" :loading="loading">注册</el-button>
        </el-form-item>
        <el-form-item>
          <el-link type="primary" @click="$router.push('/login')">已有账号？去登录</el-link>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { authApi } from '../api/api';

const router = useRouter();
const registerFormRef = ref(null);
const loading = ref(false);

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== registerForm.user_password) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const registerForm = reactive({
  user_phone: '',
  user_name: '',
  user_password: '',
  confirm_password: '',
  id_card: '',
  email: ''
});

const rules = {
  user_phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  user_name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  user_password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirm_password: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ],
  id_card: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/, message: '请输入正确的身份证号格式', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
};

const handleRegister = async () => {
  if (!registerFormRef.value) return;
  
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const { confirm_password, ...registerData } = registerForm;
        const res = await authApi.register(registerData);
        if (res.message === '注册成功') {
          ElMessage.success('注册成功，请登录');
          router.push('/login');
        }
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '注册失败，请检查输入信息');
      } finally {
        loading.value = false;
      }
    }
  });
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.register-card {
  width: 450px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  border-radius: 10px;
}

.register-header {
  text-align: center;
}

.register-header h2 {
  margin: 0 0 10px 0;
  color: #409EFF;
  font-size: 24px;
}

.register-header p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

:deep(.el-card__header) {
  background-color: #f8f9fa;
  border-bottom: 1px solid #ebeef5;
}
</style>