<template>
  <div class="user-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户列表</span>
          <div>
            <el-input v-model="searchKeyword" placeholder="搜索用户名/手机号" style="width: 200px" clearable />
            <el-select v-model="searchType" placeholder="用户类型" clearable style="width: 120px; margin-left: 10px">
              <el-option label="普通用户" :value="1" /><el-option label="管理员" :value="2" /><el-option label="核保员" :value="3" /><el-option label="理赔员" :value="4" />
            </el-select>
            <el-button type="primary" style="margin-left: 10px" @click="handleSearch">搜索</el-button>
          </div>
        </div>
      </template>

      <el-table :data="userList" v-loading="loading" stripe>
        <el-table-column prop="user_id" label="用户ID" width="100" />
        <el-table-column prop="user_name" label="用户名" width="120" />
        <el-table-column prop="user_phone" label="手机号" width="130" />
        <el-table-column prop="id_card" label="身份证号" width="180" />
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
        <el-table-column prop="user_type" label="用户类型" width="100">
          <template #default="{ row }"><el-tag :type="getUserTypeTag(row.user_type)">{{ getUserTypeText(row.user_type) }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="real_name_auth_status" label="实名认证" width="100">
          <template #default="{ row }"><el-tag :type="row.real_name_auth_status === 1 ? 'success' : 'warning'">{{ row.real_name_auth_status === 1 ? '已认证' : '未认证' }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }"><el-switch v-model="row.status" :active-value="1" :inactive-value="0" @change="handleStatusChange(row)" /></template>
        </el-table-column>
        <el-table-column prop="create_time" label="注册时间" width="180">
          <template #default="{ row }">{{ formatDate(row.create_time) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }"><el-button type="primary" link @click="handleEdit(row)">编辑</el-button></template>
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

    <el-dialog v-model="dialogVisible" title="编辑用户" width="500px">
      <el-form :model="userForm" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="user_name"><el-input v-model="userForm.user_name" /></el-form-item>
        <el-form-item label="手机号" prop="user_phone"><el-input v-model="userForm.user_phone" disabled /></el-form-item>
        <el-form-item label="身份证号" prop="id_card"><el-input v-model="userForm.id_card" /></el-form-item>
        <el-form-item label="邮箱" prop="email"><el-input v-model="userForm.email" /></el-form-item>
        <el-form-item label="用户类型" prop="user_type">
          <el-select v-model="userForm.user_type" style="width: 100%">
            <el-option label="普通用户" :value="1" /><el-option label="管理员" :value="2" /><el-option label="核保员" :value="3" /><el-option label="理赔员" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="实名认证" prop="real_name_auth_status">
          <el-select v-model="userForm.real_name_auth_status" style="width: 100%">
            <el-option label="未认证" :value="0" /><el-option label="已认证" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status"><el-switch v-model="userForm.status" :active-value="1" :inactive-value="0" /></el-form-item>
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
import { ElMessage } from 'element-plus';
import { adminApi } from '../../api/api';

const userList = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const formRef = ref(null);
const searchKeyword = ref('');
const searchType = ref(null);

const pagination = reactive({ page: 1, pageSize: 10, total: 0 });

const userForm = reactive({ user_id: null, user_name: '', user_phone: '', id_card: '', email: '', user_type: 1, real_name_auth_status: 0, status: 1 });

const rules = { user_name: [{ required: true, message: '请输入用户名', trigger: 'blur' }] };

const getUserTypeTag = (type) => { const types = { 1: 'info', 2: 'danger', 3: 'warning', 4: 'success' }; return types[type] || 'info'; };
const getUserTypeText = (type) => { const texts = { 1: '普通用户', 2: '管理员', 3: '核保员', 4: '理赔员' }; return texts[type] || '未知'; };
const formatDate = (date) => { if (!date) return ''; return new Date(date).toLocaleString(); };

const handleSearch = () => { pagination.page = 1; fetchUserList(); };

const handleEdit = (row) => { Object.assign(userForm, row); dialogVisible.value = true; };

const handleSave = async () => {
  if (!formRef.value) return;
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try { await adminApi.updateUser(userForm.user_id, userForm); ElMessage.success('用户更新成功'); dialogVisible.value = false; fetchUserList(); }
      catch (error) { ElMessage.error(error.response?.data?.message || '操作失败'); }
      finally { loading.value = false; }
    }
  });
};

const handleStatusChange = async (row) => { try { await adminApi.updateUser(row.user_id, { status: row.status }); ElMessage.success('状态更新成功'); } catch (error) { ElMessage.error('状态更新失败'); } };

const handleSizeChange = () => { pagination.page = 1; fetchUserList(); };
const handlePageChange = () => { fetchUserList(); };

const fetchUserList = async () => {
  loading.value = true;
  try { const res = await adminApi.getUserList({ page: pagination.page, pageSize: pagination.pageSize, keyword: searchKeyword.value, user_type: searchType.value }); userList.value = res.list || []; pagination.total = res.total || 0; }
  catch (error) { console.error('获取用户列表失败', error); }
  finally { loading.value = false; }
};

onMounted(() => { fetchUserList(); });
</script>

<style scoped>
.user-management { padding: 0; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>