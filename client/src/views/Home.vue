<template>
  <div class="home-container">
    <el-container>
      <el-header class="header">
        <div class="header-content">
          <div class="logo" @click="$router.push('/')">保险商城</div>
          <el-menu mode="horizontal" :default-active="activeIndex" class="header-menu" @select="handleMenuSelect">
            <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
            <el-menu-item index="2">保险产品</el-menu-item>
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
        <div class="search-bar">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索保险产品"
            size="large"
            class="search-input"
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button :icon="Search" @click="handleSearch" />
            </template>
          </el-input>
        </div>

        <div class="insurance-types">
          <el-row :gutter="20">
            <el-col :span="6" v-for="type in insuranceTypes" :key="type.category_id">
              <el-card class="type-card" shadow="hover" @click="filterByType(type.category_name)">
                <el-icon size="40" :color="type.color"><component :is="getIconComponent(type.icon)" /></el-icon>
                <h3>{{ type.category_name }}</h3>
                <p>{{ type.description }}</p>
              </el-card>
            </el-col>
          </el-row>
        </div>

        <div class="products-section">
          <div class="section-header">
            <h2>热门保险产品</h2>
            <el-button type="primary" link @click="$router.push('/products')">查看更多</el-button>
          </div>
          <el-row :gutter="20" v-loading="loading">
            <el-col :span="8" v-for="product in products" :key="product.product_id">
              <el-card class="product-card" shadow="hover" @click="goToProductDetail(product.product_id)">
                <div class="product-status" :class="{ 'status-off': product.product_status === 0 }">
                  {{ product.product_status === 1 ? '在售' : '已下架' }}
                </div>
                <h3 class="product-name">{{ product.product_name }}</h3>
                <div class="product-info">
                  <p><strong>险种类型：</strong>{{ product.insurance_type }}</p>
                  <p><strong>保障期限：</strong>{{ product.protection_period }}</p>
                  <p><strong>适用人群：</strong>{{ product.applicable_people }}</p>
                  <p><strong>保额范围：</strong>{{ product.insured_amount_range }}</p>
                </div>
                <div class="product-action">
                  <span class="price">查看详情</span>
                  <el-button type="primary" size="small">立即投保</el-button>
                </div>
              </el-card>
            </el-col>
          </el-row>
          <el-empty v-if="!loading && products.length === 0" description="暂无保险产品" />
        </div>
      </el-main>

      <el-footer class="footer">
        <p>&copy; 2024 互联网保险平台 - 保障您的美好生活</p>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Search, User, OfficeBuilding, FirstAidKit, Coin, DocumentChecked, Setting } from '@element-plus/icons-vue';
import { productApi, categoryApi } from '../api/api';

const router = useRouter();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const searchKeyword = ref('');
const activeIndex = ref('1');
const loading = ref(false);
const products = ref([]);
const insuranceTypes = ref([]);

const iconMap = {
  'User': User,
  'FirstAidKit': FirstAidKit,
  'Coin': Coin,
  'OfficeBuilding': OfficeBuilding
};

const getIconComponent = (iconName) => {
  return iconMap[iconName] || User;
};

const handleMenuSelect = (index) => {
  if (index === '2') {
    router.push('/products');
  }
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

const handleSearch = () => {
  router.push({ path: '/products', query: { keyword: searchKeyword.value } });
};

const filterByType = (type) => {
  router.push({ path: '/products', query: { type } });
};

const goToProductDetail = (id) => {
  router.push(`/product/${id}`);
};

const fetchCategories = async () => {
  try {
    const res = await categoryApi.getCategories({ status: 1 });
    insuranceTypes.value = res.categories || [];
  } catch (error) {
    console.error('获取分类列表失败', error);
  }
};

const fetchProducts = async () => {
  loading.value = true;
  try {
    const res = await productApi.getProducts();
    products.value = res.products || [];
  } catch (error) {
    console.error('获取产品列表失败', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchCategories();
  fetchProducts();
});
</script>

<style scoped>
.home-container {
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

.search-bar {
  margin: 30px 0;
}

.search-input {
  max-width: 600px;
  margin: 0 auto;
  display: block;
}

.insurance-types {
  margin: 40px 0;
}

.type-card {
  text-align: center;
  cursor: pointer;
  transition: transform 0.3s;
}

.type-card:hover {
  transform: translateY(-5px);
}

.type-card h3 {
  margin: 15px 0 5px;
  color: #303133;
}

.type-card p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.products-section {
  margin-top: 40px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  margin: 0;
  color: #303133;
}

.product-card {
  position: relative;
  margin-bottom: 20px;
  cursor: pointer;
  transition: transform 0.3s;
}

.product-card:hover {
  transform: translateY(-5px);
}

.product-status {
  position: absolute;
  top: 10px;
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

.product-name {
  margin: 0 0 15px;
  color: #303133;
  font-size: 18px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-info p {
  margin: 8px 0;
  color: #606266;
  font-size: 14px;
}

.product-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.price {
  color: #F56C6C;
  font-size: 18px;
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
</style>