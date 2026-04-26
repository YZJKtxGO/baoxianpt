<template>
  <div class="profile-container">
    <el-container>
      <el-header class="header">
        <div class="header-content">
          <div class="logo" @click="$router.push('/')">保险商城</div>
          <el-menu mode="horizontal" :default-active="activeIndex" class="header-menu">
            <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
            <el-menu-item index="2" @click="$router.push('/products')">保险产品</el-menu-item>
          </el-menu>
          <div class="header-right">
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
          </div>
        </div>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card class="sidebar-card">
              <el-menu :default-active="menuActive" @select="handleMenuSelect">
                <el-menu-item index="info">基本信息</el-menu-item>
                <el-menu-item index="security">安全设置</el-menu-item>
              </el-menu>
            </el-card>
          </el-col>
          <el-col :span="18">
            <el-card v-if="menuActive === 'info'" class="content-card">
              <template #header>
                <span>基本信息</span>
              </template>
              <el-form :model="profileForm" label-width="100px">
                <el-form-item label="用户姓名">
                  <el-input v-model="profileForm.user_name" />
                </el-form-item>
                <el-form-item label="手机号">
                  <el-input v-model="profileForm.user_phone" disabled />
                </el-form-item>
                <el-form-item label="身份证号">
                  <el-input v-model="profileForm.id_card" />
                </el-form-item>
                <el-form-item label="邮箱">
                  <el-input v-model="profileForm.email" />
                </el-form-item>
                <el-form-item label="地址">
                  <el-input v-model="profileForm.address" type="textarea" :rows="2" />
                </el-form-item>
                <el-form-item label="实名认证">
                  <el-tag :type="profileForm.real_name_auth_status === 1 ? 'success' : 'warning'">
                    {{ profileForm.real_name_auth_status === 1 ? '已认证' : '未认证' }}
                  </el-tag>
                </el-form-item>
                <el-form-item label="用户类型">
                  <el-tag>{{ getUserTypeText(profileForm.user_type) }}</el-tag>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleUpdateProfile" :loading="loading">保存修改</el-button>
                </el-form-item>
              </el-form>
            </el-card>

            <el-card v-if="menuActive === 'security'" class="content-card">
              <template #header>
                <span>安全设置</span>
              </template>
              <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
                <el-form-item label="原密码" prop="old_password">
                  <el-input v-model="passwordForm.old_password" type="password" show-password />
                </el-form-item>
                <el-form-item label="新密码" prop="new_password">
                  <el-input v-model="passwordForm.new_password" type="password" show-password />
                </el-form-item>
                <el-form-item label="确认密码" prop="confirm_password">
                  <el-input v-model="passwordForm.confirm_password" type="password" show-password />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleChangePassword" :loading="loading">修改密码</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>
      </el-main>

      <el-footer class="footer">
        <p>&copy; 2024 互联网保险平台 - 保障您的美好生活</p>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Setting } from '@element-plus/icons-vue';
import { authApi } from '../api/api';

const router = useRouter();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('1');
const menuActive = ref('info');
const loading = ref(false);
const passwordFormRef = ref(null);

const profileForm = reactive({
  user_name: '',
  user_phone: '',
  id_card: '',
  email: '',
  address: '',
  real_name_auth_status: 0,
  user_type: 1
});

const passwordForm = reactive({
  old_password: '',
  new_password: '',
  confirm_password: ''
});

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.new_password) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const passwordRules = {
  old_password: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  new_password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirm_password: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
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

const handleMenuSelect = (index) => {
  menuActive.value = index;
};

const getUserTypeText = (type) => {
  const texts = {
    1: '普通用户',
    2: '管理员',
    3: '核保员',
    4: '理赔员'
  };
  return texts[type] || '未知';
};

const handleUpdateProfile = async () => {
  loading.value = true;
  try {
    const res = await authApi.updateProfile({
      user_name: profileForm.user_name,
      email: profileForm.email,
      address: profileForm.address
    });
    if (res.message === '个人信息更新成功') {
      ElMessage.success('个人信息更新成功');
      localStorage.setItem('user', JSON.stringify(profileForm));
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '个人信息更新失败');
  } finally {
    loading.value = false;
  }
};

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return;

  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const res = await authApi.updateProfile({
          old_password: passwordForm.old_password,
          new_password: passwordForm.new_password
        });
        if (res.message === '密码修改成功') {
          ElMessage.success('密码修改成功');
          passwordForm.old_password = '';
          passwordForm.new_password = '';
          passwordForm.confirm_password = '';
        }
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '密码修改失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

const fetchProfile = async () => {
  try {
    const res = await authApi.getProfile();
    Object.assign(profileForm, res.user || {});
  } catch (error) {
    console.error('获取个人信息失败', error);
  }
};

onMounted(() => {
  fetchProfile();
});
</script>

<style scoped>
.profile-container {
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

.sidebar-card {
  position: sticky;
  top: 20px;
}

.content-card {
  min-height: 400px;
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