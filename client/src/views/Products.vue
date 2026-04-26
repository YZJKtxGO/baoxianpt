<template>
  <div class="products-container">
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
        <el-row :gutter="20">
          <el-col :span="4">
            <el-card class="filter-card">
              <template #header>
                <span>筛选条件</span>
              </template>
              <div class="filter-section">
                <h4>险种类型</h4>
                <el-checkbox-group v-model="selectedTypes" @change="handleFilterChange">
                  <el-checkbox label="人寿保险">人寿保险</el-checkbox>
                  <el-checkbox label="健康保险">健康保险</el-checkbox>
                  <el-checkbox label="意外保险">意外保险</el-checkbox>
                  <el-checkbox label="财产保险">财产保险</el-checkbox>
                </el-checkbox-group>
              </div>
              <div class="filter-section">
                <h4>保障期限</h4>
                <el-checkbox-group v-model="selectedPeriods" @change="handleFilterChange">
                  <el-checkbox label="1年">1年</el-checkbox>
                  <el-checkbox label="3年">3年</el-checkbox>
                  <el-checkbox label="5年">5年</el-checkbox>
                  <el-checkbox label="终身">终身</el-checkbox>
                </el-checkbox-group>
              </div>
            </el-card>
          </el-col>

          <el-col :span="20">
            <div class="products-header">
              <div class="search-box">
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索产品名称"
                  size="large"
                  @keyup.enter="handleSearch"
                >
                  <template #append>
                    <el-button :icon="Search" @click="handleSearch" />
                  </template>
                </el-input>
              </div>
              <div class="sort-box">
                <span>排序：</span>
                <el-select v-model="sortBy" size="large" @change="handleSortChange">
                  <el-option label="默认排序" value="default" />
                  <el-option label="价格从低到高" value="price_asc" />
                  <el-option label="价格从高到低" value="price_desc" />
                </el-select>
              </div>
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
import { ref, reactive, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Search, User, Setting } from '@element-plus/icons-vue';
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
.products-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 0;
}

.header-content {
  max-width: 1400px;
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
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.filter-card {
  position: sticky;
  top: 20px;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-section h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 14px;
}

.filter-section .el-checkbox {
  display: block;
  margin: 5px 0;
}

.products-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-box {
  width: 300px;
}

.sort-box {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-box span {
  color: #606266;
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

.pagination {
  margin-top: 30px;
  text-align: center;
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