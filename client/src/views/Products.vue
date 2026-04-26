<template>
  <div class="products-container">
    <!-- 顶部导航栏 -->
    <header class="navbar">
      <div class="container">
        <div class="navbar-brand">
          <h1 class="logo" @click="$router.push('/')">保险商城</h1>
        </div>
        <nav class="navbar-nav">
          <ul>
            <li><a href="/" :class="{ active: activeIndex === '1' }" @click="$router.push('/'); activeIndex = '1'">首页</a></li>
            <li><a href="/products" :class="{ active: activeIndex === '2' }" @click="$router.push('/products'); activeIndex = '2'">保险产品</a></li>
          </ul>
        </nav>
        <div class="navbar-actions">
          <template v-if="!token">
            <button class="btn btn-outline" @click="$router.push('/login')">登录</button>
            <button class="btn btn-primary" @click="$router.push('/register')">注册</button>
          </template>
          <template v-else>
            <button v-if="user.user_type === 2" class="btn btn-warning" @click="$router.push('/admin')">
              <el-icon><Setting /></el-icon> 管理后台
            </button>
            <div class="user-menu">
              <button class="user-button">
                <el-icon><User /></el-icon>
                <span>{{ user.user_name }}</span>
                <el-icon><ArrowDown /></el-icon>
              </button>
              <div class="user-dropdown">
                <a href="/profile" @click="$router.push('/profile')">个人中心</a>
                <a href="/orders" @click="$router.push('/orders')">我的订单</a>
                <a href="/claims" @click="$router.push('/claims')">我的理赔</a>
                <hr>
                <a href="#" @click="handleLogout">退出登录</a>
              </div>
            </div>
          </template>
        </div>
      </div>
    </header>

    <!-- 英雄区域 -->
    <section class="hero">
      <div class="container">
        <h2 class="hero-title">为您提供全方位的保险保障</h2>
        <p class="hero-subtitle">选择适合您的保险产品，让生活更加安心</p>
        <div class="hero-search">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索保险产品"
            size="large"
            @keyup.enter="handleSearch"
            class="hero-search-input"
          >
            <template #append>
              <el-button type="primary" :icon="Search" @click="handleSearch" class="hero-search-button" />
            </template>
          </el-input>
        </div>
      </div>
    </section>

    <!-- 主内容区域 -->
    <main class="main">
      <div class="container">
        <div class="layout">
          <!-- 左侧筛选区域 -->
          <aside class="sidebar">
            <div class="filter-panel">
              <h3 class="filter-title">筛选条件</h3>
              
              <!-- 险种类型 -->
              <div class="filter-section">
                <h4 class="filter-section-title">险种类型</h4>
                <el-checkbox-group v-model="selectedTypes" @change="handleFilterChange">
                  <el-checkbox label="人寿保险" class="filter-checkbox">人寿保险</el-checkbox>
                  <el-checkbox label="健康保险" class="filter-checkbox">健康保险</el-checkbox>
                  <el-checkbox label="意外保险" class="filter-checkbox">意外保险</el-checkbox>
                  <el-checkbox label="财产保险" class="filter-checkbox">财产保险</el-checkbox>
                </el-checkbox-group>
              </div>
              
              <!-- 保障期限 -->
              <div class="filter-section">
                <h4 class="filter-section-title">保障期限</h4>
                <el-checkbox-group v-model="selectedPeriods" @change="handleFilterChange">
                  <el-checkbox label="1年" class="filter-checkbox">1年</el-checkbox>
                  <el-checkbox label="3年" class="filter-checkbox">3年</el-checkbox>
                  <el-checkbox label="5年" class="filter-checkbox">5年</el-checkbox>
                  <el-checkbox label="终身" class="filter-checkbox">终身</el-checkbox>
                </el-checkbox-group>
              </div>
              
              <!-- 筛选操作 -->
              <div class="filter-actions">
                <button class="btn btn-outline" @click="resetFilters">重置</button>
                <button class="btn btn-primary" @click="handleSearch">应用筛选</button>
              </div>
            </div>
          </aside>

          <!-- 右侧产品列表 -->
          <div class="content">
            <!-- 排序和视图控制 -->
            <div class="toolbar">
              <div class="sort-control">
                <span>排序：</span>
                <el-select v-model="sortBy" size="large" @change="handleSortChange" class="sort-select">
                  <el-option label="默认排序" value="default" />
                  <el-option label="价格从低到高" value="price_asc" />
                  <el-option label="价格从高到低" value="price_desc" />
                </el-select>
              </div>
            </div>

            <!-- 产品网格 -->
            <div class="products-grid" v-loading="loading">
              <div class="product-card" v-for="product in products" :key="product.product_id">
                <div class="product-image">
                  <img :src="getProductImage(product.product_id)" alt="产品图片">
                  <span class="product-status" :class="{ 'status-off': product.product_status === 0 }">
                    {{ product.product_status === 1 ? '在售' : '已下架' }}
                  </span>
                </div>
                <div class="product-info">
                  <h3 class="product-name">{{ product.product_name }}</h3>
                  <div class="product-details">
                    <div class="detail-item">
                      <el-icon class="detail-icon"><InfoFilled /></el-icon>
                      <span>{{ product.insurance_type }}</span>
                    </div>
                    <div class="detail-item">
                      <el-icon class="detail-icon"><Timer /></el-icon>
                      <span>{{ product.protection_period }}</span>
                    </div>
                    <div class="detail-item">
                      <el-icon class="detail-icon"><UserFilled /></el-icon>
                      <span>{{ product.applicable_people }}</span>
                    </div>
                    <div class="detail-item">
                      <el-icon class="detail-icon"><Money /></el-icon>
                      <span>{{ product.insured_amount_range }}</span>
                    </div>
                  </div>
                  <div class="product-actions">
                    <button class="btn btn-secondary" @click="goToProductDetail(product.product_id)">查看详情</button>
                    <button class="btn btn-primary" @click="goToProductDetail(product.product_id)">立即投保</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 空状态 -->
            <div class="empty-state" v-if="!loading && products.length === 0">
              <el-empty description="暂无保险产品" />
            </div>

            <!-- 分页 -->
            <div class="pagination" v-if="total > 0">
              <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :total="total"
                :page-sizes="[9, 18, 36]"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
              />
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-info">
            <h3 class="footer-logo">保险商城</h3>
            <p class="footer-description">为您提供全方位的保险保障服务</p>
          </div>
          <div class="footer-links">
            <div class="footer-link-group">
              <h4>关于我们</h4>
              <ul>
                <li><a href="#">公司简介</a></li>
                <li><a href="#">联系我们</a></li>
                <li><a href="#">加入我们</a></li>
              </ul>
            </div>
            <div class="footer-link-group">
              <h4>帮助中心</h4>
              <ul>
                <li><a href="#">常见问题</a></li>
                <li><a href="#">投保指南</a></li>
                <li><a href="#">理赔流程</a></li>
              </ul>
            </div>
            <div class="footer-link-group">
              <h4>法律声明</h4>
              <ul>
                <li><a href="#">隐私政策</a></li>
                <li><a href="#">服务条款</a></li>
                <li><a href="#">免责声明</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2024 保险商城. 保留所有权利.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Search, User, Setting, InfoFilled, Timer, UserFilled, Money, ArrowDown } from '@element-plus/icons-vue';
import { productApi } from '../api/api';

const router = useRouter();
const route = useRoute();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('2');
const loading = ref(false);
const products = ref([]);
const searchKeyword = ref('');
const sortBy = ref('default');
const selectedTypes = ref([]);
const selectedPeriods = ref([]);
const currentPage = ref(1);
const pageSize = ref(9);
const total = ref(0);

const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  ElMessage.success('退出登录成功');
  router.push('/login');
};

const goToProductDetail = (id) => {
  router.push(`/product/${id}`);
};

const handleSearch = () => {
  currentPage.value = 1;
  fetchProducts();
};

const handleFilterChange = () => {
  currentPage.value = 1;
  fetchProducts();
};

const handleSortChange = () => {
  currentPage.value = 1;
  fetchProducts();
};

const handleSizeChange = () => {
  currentPage.value = 1;
  fetchProducts();
};

const handleCurrentChange = () => {
  fetchProducts();
};

const resetFilters = () => {
  selectedTypes.value = [];
  selectedPeriods.value = [];
  searchKeyword.value = '';
  sortBy.value = 'default';
  currentPage.value = 1;
  fetchProducts();
};

const getProductImage = (productId) => {
  // 生成随机的保险相关图片
  const imagePrompts = [
    'insurance policy document with shield and protection symbols',
    'family protection insurance concept',
    'health insurance medical shield concept',
    'financial security insurance concept',
    'life insurance protection concept'
  ];
  const randomPrompt = imagePrompts[productId % imagePrompts.length];
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(randomPrompt)}&image_size=square`;
};

const fetchProducts = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value
    };
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value;
    }
    if (selectedTypes.value.length > 0) {
      params.insurance_type = selectedTypes.value.join(',');
    }
    if (selectedPeriods.value.length > 0) {
      params.protection_period = selectedPeriods.value.join(',');
    }
    if (sortBy.value !== 'default') {
      params.sort = sortBy.value;
    }
    
    const res = await productApi.getProducts(params);
    products.value = res.products || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取产品列表失败', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (route.query.keyword) {
    searchKeyword.value = route.query.keyword;
  }
  if (route.query.type) {
    selectedTypes.value = [route.query.type];
  }
  fetchProducts();
});

watch(() => route.query, (query) => {
  if (query.keyword) {
    searchKeyword.value = query.keyword;
  }
  if (query.type) {
    selectedTypes.value = [query.type];
  }
  fetchProducts();
}, { deep: true });
</script>

<style scoped>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 主容器 */
.products-container {
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #f5f7fa;
  color: #303133;
}

/* 容器 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 按钮样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border: 1px solid transparent;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  gap: 6px;
}

.btn-primary {
  background-color: #409EFF;
  color: #fff;
  border-color: #409EFF;
}

.btn-primary:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

.btn-outline {
  background-color: #fff;
  color: #409EFF;
  border-color: #409EFF;
}

.btn-outline:hover {
  background-color: #ecf5ff;
}

.btn-secondary {
  background-color: #f5f7fa;
  color: #606266;
  border-color: #dcdfe6;
}

.btn-secondary:hover {
  background-color: #ebeef5;
}

.btn-warning {
  background-color: #E6A23C;
  color: #fff;
  border-color: #E6A23C;
}

.btn-warning:hover {
  background-color: #ebb563;
  border-color: #ebb563;
}

/* 导航栏 */
.navbar {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
}

.navbar-brand .logo {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  cursor: pointer;
  transition: all 0.3s;
}

.navbar-brand .logo:hover {
  color: #66b1ff;
  transform: scale(1.05);
}

.navbar-nav ul {
  display: flex;
  list-style: none;
  gap: 30px;
}

.navbar-nav a {
  text-decoration: none;
  color: #606266;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s;
  position: relative;
}

.navbar-nav a:hover {
  color: #409EFF;
}

.navbar-nav a.active {
  color: #409EFF;
}

.navbar-nav a.active::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: #409EFF;
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

/* 用户菜单 */
.user-menu {
  position: relative;
}

.user-button {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #409EFF;
  font-weight: 500;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 20px;
  transition: all 0.3s;
}

.user-button:hover {
  background-color: #ecf5ff;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 8px 0;
  min-width: 180px;
  margin-top: 8px;
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s;
}

.user-menu:hover .user-dropdown {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.user-dropdown a {
  display: block;
  padding: 10px 20px;
  color: #606266;
  text-decoration: none;
  transition: all 0.3s;
  font-size: 14px;
}

.user-dropdown a:hover {
  background-color: #f5f7fa;
  color: #409EFF;
}

.user-dropdown hr {
  margin: 8px 0;
  border: none;
  border-top: 1px solid #ebeef5;
}

/* 英雄区域 */
.hero {
  background: linear-gradient(135deg, #409EFF 0%, #66b1ff 100%);
  color: #fff;
  padding: 80px 0;
  text-align: center;
}

.hero-title {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 16px;
}

.hero-subtitle {
  font-size: 18px;
  margin-bottom: 32px;
  opacity: 0.9;
}

.hero-search {
  max-width: 600px;
  margin: 0 auto;
}

.hero-search-input {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.hero-search-button {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

/* 主内容区域 */
.main {
  padding: 40px 0;
}

.layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 30px;
}

/* 侧边栏 */
.sidebar {
  position: sticky;
  top: 90px;
  height: fit-content;
}

.filter-panel {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.filter-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #303133;
}

.filter-section {
  margin-bottom: 24px;
}

.filter-section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #606266;
  padding-bottom: 6px;
  border-bottom: 1px solid #ebeef5;
}

.filter-checkbox {
  display: block;
  margin: 8px 0;
  padding: 6px 0;
  transition: all 0.3s;
  border-radius: 4px;
  padding-left: 8px;
}

.filter-checkbox:hover {
  background-color: #f5f7fa;
}

.filter-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.filter-actions .btn {
  flex: 1;
}

/* 内容区域 */
.content {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

/* 工具栏 */
.toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.sort-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-control span {
  color: #606266;
  font-weight: 500;
}

.sort-select {
  min-width: 160px;
}

/* 产品网格 */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 30px;
}

/* 产品卡片 */
.product-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
}

.product-image {
  position: relative;
  height: 200px;
  overflow: hidden;
  background: #f5f7fa;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.product-status {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: #67C23A;
  color: #fff;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  z-index: 1;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.product-status.status-off {
  background-color: #909399;
}

.product-info {
  padding: 20px;
}

.product-name {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
}

.product-details {
  margin-bottom: 20px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}

.detail-icon {
  font-size: 14px;
  color: #409EFF;
  width: 16px;
  text-align: center;
}

.product-actions {
  display: flex;
  gap: 10px;
}

.product-actions .btn {
  flex: 1;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 0;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

/* 页脚 */
.footer {
  background-color: #303133;
  color: #fff;
  padding: 60px 0 30px;
  margin-top: 60px;
}

.footer-content {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 40px;
  margin-bottom: 40px;
}

.footer-info .footer-logo {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 16px;
  color: #fff;
}

.footer-description {
  font-size: 14px;
  opacity: 0.8;
  line-height: 1.6;
}

.footer-links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
}

.footer-link-group h4 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #fff;
}

.footer-link-group ul {
  list-style: none;
}

.footer-link-group li {
  margin-bottom: 10px;
}

.footer-link-group a {
  color: #c0c4cc;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s;
}

.footer-link-group a:hover {
  color: #409EFF;
}

.footer-bottom {
  text-align: center;
  padding-top: 30px;
  border-top: 1px solid #4E5969;
  font-size: 14px;
  opacity: 0.8;
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.product-card {
  animation: fadeIn 0.6s ease-out;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .layout {
    grid-template-columns: 240px 1fr;
  }
  
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
  
  .footer-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .footer-links {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .navbar .container {
    flex-direction: column;
    height: auto;
    padding: 15px 20px;
    gap: 15px;
  }
  
  .navbar-nav ul {
    gap: 20px;
  }
  
  .hero-title {
    font-size: 28px;
  }
  
  .hero-subtitle {
    font-size: 16px;
  }
  
  .layout {
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    position: static;
  }
  
  .content {
    padding: 20px;
  }
  
  .toolbar {
    justify-content: center;
  }
  
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .footer-links {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .footer-link-group {
    margin-bottom: 20px;
  }
}
</style>