<template>
  <div class="product-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>商品列表</span>
          <el-button type="primary" @click="handleCreate">新建商品</el-button>
        </div>
      </template>

      <div class="toolbar">
        <el-input v-model="searchKeyword" placeholder="搜索商品名称" style="width: 200px" clearable @clear="handleSearch" />
        <el-select v-model="searchCategory" placeholder="选择分类" clearable style="width: 150px; margin-left: 10px">
          <el-option v-for="cat in categories" :key="cat.category_id" :label="cat.category_name" :value="cat.category_id" />
        </el-select>
        <el-select v-model="searchStatus" placeholder="选择状态" clearable style="width: 120px; margin-left: 10px">
          <el-option label="上架" :value="1" />
          <el-option label="下架" :value="0" />
        </el-select>
        <el-button type="primary" style="margin-left: 10px" @click="handleSearch">搜索</el-button>
      </div>

      <el-table :data="products" v-loading="loading" stripe style="margin-top: 20px">
        <el-table-column prop="product_id" label="商品ID" width="100" />
        <el-table-column prop="product_name" label="商品名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="category_name" label="分类" width="120" />
        <el-table-column prop="insurance_type" label="保险类型" width="120" show-overflow-tooltip />
        <el-table-column prop="protection_period" label="保障期限" width="100" />
        <el-table-column prop="product_status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.product_status === 1 ? 'success' : 'info'">{{ row.product_status === 1 ? '上架' : '下架' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button :type="row.product_status === 1 ? 'warning' : 'success'" link @click="handleToggleStatus(row)">
              {{ row.product_status === 1 ? '下架' : '上架' }}
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next"
        style="margin-top: 20px"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑商品' : '新建商品'" width="700px">
      <el-form :model="productForm" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="商品名称" prop="product_name">
          <el-input v-model="productForm.product_name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="所属分类" prop="category_id">
          <el-select v-model="productForm.category_id" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat.category_id" :label="cat.category_name" :value="cat.category_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="保险类型" prop="insurance_type">
          <el-input v-model="productForm.insurance_type" placeholder="请输入保险类型" />
        </el-form-item>
        <el-form-item label="保障期限" prop="protection_period">
          <el-input v-model="productForm.protection_period" placeholder="请输入保障期限" />
        </el-form-item>
        <el-form-item label="适用人群" prop="applicable_people">
          <el-input v-model="productForm.applicable_people" placeholder="请输入适用人群" />
        </el-form-item>
        <el-form-item label="保额范围" prop="insured_amount_range">
          <el-input v-model="productForm.insured_amount_range" placeholder="请输入保额范围" />
        </el-form-item>
        <el-form-item label="费率表" prop="rate_table">
          <el-input v-model="productForm.rate_table" type="textarea" :rows="3" placeholder="请输入费率表" />
        </el-form-item>
        <el-form-item label="保障范围" prop="protection_scope">
          <el-input v-model="productForm.protection_scope" type="textarea" :rows="3" placeholder="请输入保障范围" />
        </el-form-item>
        <el-form-item label="免责条款" prop="exemption_clause">
          <el-input v-model="productForm.exemption_clause" type="textarea" :rows="3" placeholder="请输入免责条款" />
        </el-form-item>
        <el-form-item label="投保条件" prop="insure_condition">
          <el-input v-model="productForm.insure_condition" type="textarea" :rows="3" placeholder="请输入投保条件" />
        </el-form-item>
        <el-form-item label="状态" prop="product_status">
          <el-switch v-model="productForm.product_status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="loading">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { productApi, categoryApi } from '../../api/api';

const products = ref([]);
const categories = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const isEdit = ref(false);
const formRef = ref(null);

const searchKeyword = ref('');
const searchCategory = ref(null);
const searchStatus = ref(null);

const pagination = reactive({ page: 1, pageSize: 10, total: 0 });

const productForm = reactive({
  product_id: null, product_name: '', category_id: null, insurance_type: '',
  protection_period: '', applicable_people: '', insured_amount_range: '',
  rate_table: '', protection_scope: '', exemption_clause: '',
  insure_condition: '', product_status: 1
});

const rules = {
  product_name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  category_id: [{ required: true, message: '请选择分类', trigger: 'change' }],
  insurance_type: [{ required: true, message: '请输入保险类型', trigger: 'blur' }],
  protection_period: [{ required: true, message: '请输入保障期限', trigger: 'blur' }],
  applicable_people: [{ required: true, message: '请输入适用人群', trigger: 'blur' }],
  insured_amount_range: [{ required: true, message: '请输入保额范围', trigger: 'blur' }],
  rate_table: [{ required: true, message: '请输入费率表', trigger: 'blur' }],
  protection_scope: [{ required: true, message: '请输入保障范围', trigger: 'blur' }],
  exemption_clause: [{ required: true, message: '请输入免责条款', trigger: 'blur' }],
  insure_condition: [{ required: true, message: '请输入投保条件', trigger: 'blur' }]
};

const handleCreate = () => {
  isEdit.value = false;
  Object.assign(productForm, { product_id: null, product_name: '', category_id: null, insurance_type: '', protection_period: '', applicable_people: '', insured_amount_range: '', rate_table: '', protection_scope: '', exemption_clause: '', insure_condition: '', product_status: 1 });
  dialogVisible.value = true;
};

const handleEdit = (row) => {
  isEdit.value = true;
  Object.assign(productForm, row);
  dialogVisible.value = true;
};

const handleSave = async () => {
  if (!formRef.value) return;
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        if (isEdit.value) {
          await productApi.updateProduct(productForm.product_id, productForm);
          ElMessage.success('商品更新成功');
        } else {
          await productApi.createProduct(productForm);
          ElMessage.success('商品创建成功');
        }
        dialogVisible.value = false;
        fetchProducts();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '操作失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleToggleStatus = async (row) => {
  try {
    await productApi.updateProduct(row.product_id, { product_status: row.product_status === 1 ? 0 : 1 });
    ElMessage.success(row.product_status === 1 ? '商品已下架' : '商品已上架');
    fetchProducts();
  } catch (error) {
    ElMessage.error('状态更新失败');
  }
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该商品吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' });
    await productApi.deleteProduct(row.product_id);
    ElMessage.success('商品删除成功');
    fetchProducts();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '删除失败');
    }
  }
};

const handleSearch = () => { pagination.page = 1; fetchProducts(); };
const handleSizeChange = () => { pagination.page = 1; fetchProducts(); };
const handlePageChange = () => { fetchProducts(); };

const fetchProducts = async () => {
  loading.value = true;
  try {
    const res = await productApi.getProducts({ page: pagination.page, pageSize: pagination.pageSize, keyword: searchKeyword.value, category_id: searchCategory.value, status: searchStatus.value });
    products.value = res.products || [];
    pagination.total = res.total || 0;
  } catch (error) {
    console.error('获取商品失败', error);
  } finally {
    loading.value = false;
  }
};

const fetchCategories = async () => {
  try {
    const res = await categoryApi.getCategories();
    categories.value = res.categories || [];
  } catch (error) {
    console.error('获取分类失败', error);
  }
};

onMounted(() => {
  fetchProducts();
  fetchCategories();
});
</script>

<style scoped>
.product-management {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.card-header span {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.toolbar {
  display: flex;
  align-items: center;
  background: #fff;
  padding: 15px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.toolbar .el-input,
.toolbar .el-select {
  flex: 1;
  min-width: 150px;
}

.el-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.el-table {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.el-table th {
  background: #f5f7fa !important;
  font-weight: 600;
  color: #303133;
}

.el-table tr:hover {
  background: #f9fafc !important;
}

.el-button--primary {
  background: #409eff;
  border-color: #409eff;
}

.el-button--primary:hover {
  background: #66b1ff;
  border-color: #66b1ff;
}

.el-button--danger {
  color: #f56c6c;
}

.el-button--danger:hover {
  color: #f78989;
}

.el-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.el-dialog__header {
  background: #f5f7fa;
  padding: 15px 20px;
  border-bottom: 1px solid #ebeef5;
}

.el-dialog__title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.el-form {
  padding: 20px 0;
}

.el-form-item {
  margin-bottom: 15px;
}

.el-form-item__label {
  font-weight: 500;
  color: #303133;
}

.el-input__inner,
.el-select__input,
.el-textarea__inner {
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s;
}

.el-input__inner:focus,
.el-select__input.is-focus,
.el-textarea__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.el-pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

/* 动画效果 */
.el-table {
  animation: fadeIn 0.3s ease-in-out;
}

.el-dialog {
  animation: slideInUp 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .product-management {
    padding: 10px;
  }
  
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .toolbar .el-input,
  .toolbar .el-select {
    width: 100%;
  }
  
  .el-dialog {
    width: 90% !important;
  }
}
</style>