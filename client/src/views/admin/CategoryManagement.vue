<template>
  <div class="category-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>分类列表</span>
          <el-button type="primary" @click="handleCreate">新建分类</el-button>
        </div>
      </template>

      <el-table :data="categories" v-loading="loading" stripe>
        <el-table-column prop="category_id" label="分类ID" width="100" />
        <el-table-column prop="category_name" label="分类名称" width="200" />
        <el-table-column prop="category_code" label="分类编码" width="150" />
        <el-table-column prop="parent_id" label="父分类ID" width="120">
          <template #default="{ row }">
            {{ row.parent_id || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="sort_order" label="排序" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑分类' : '新建分类'" width="500px">
      <el-form :model="categoryForm" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="分类名称" prop="category_name">
          <el-input v-model="categoryForm.category_name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类编码" prop="category_code">
          <el-input v-model="categoryForm.category_code" placeholder="请输入分类编码" />
        </el-form-item>
        <el-form-item label="父分类" prop="parent_id">
          <el-select v-model="categoryForm.parent_id" placeholder="请选择父分类" clearable style="width: 100%">
            <el-option
              v-for="cat in flatCategories"
              :key="cat.category_id"
              :label="cat.category_name"
              :value="cat.category_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sort_order">
          <el-input-number v-model="categoryForm.sort_order" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="categoryForm.status" :active-value="1" :inactive-value="0" />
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
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { categoryApi } from '../../api/api';

const categories = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const isEdit = ref(false);
const formRef = ref(null);

const categoryForm = reactive({
  category_id: null,
  category_name: '',
  category_code: '',
  parent_id: null,
  sort_order: 0,
  status: 1
});

const rules = {
  category_name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  category_code: [{ required: true, message: '请输入分类编码', trigger: 'blur' }]
};

const flatCategories = computed(() => {
  return categories.value.filter(cat => !cat.parent_id);
});

const handleCreate = () => {
  isEdit.value = false;
  Object.assign(categoryForm, { category_id: null, category_name: '', category_code: '', parent_id: null, sort_order: 0, status: 1 });
  dialogVisible.value = true;
};

const handleEdit = (row) => {
  isEdit.value = true;
  Object.assign(categoryForm, row);
  dialogVisible.value = true;
};

const handleSave = async () => {
  if (!formRef.value) return;
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        if (isEdit.value) {
          await categoryApi.updateCategory(categoryForm.category_id, categoryForm);
          ElMessage.success('分类更新成功');
        } else {
          await categoryApi.createCategory(categoryForm);
          ElMessage.success('分类创建成功');
        }
        dialogVisible.value = false;
        fetchCategories();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '操作失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该分类吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' });
    ElMessage.success('分类删除成功');
    fetchCategories();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '删除失败');
    }
  }
};

const fetchCategories = async () => {
  loading.value = true;
  try {
    const res = await categoryApi.getCategories();
    categories.value = res.categories || [];
  } catch (error) {
    console.error('获取分类失败', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchCategories();
});
</script>

<style scoped>
.category-management { padding: 0; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>