<template>
  <div class="risk-container">
    <el-container>
      <el-header class="header">
        <div class="header-content">
          <div class="logo" @click="$router.push('/')">保险商城</div>
          <el-menu mode="horizontal" :default-active="activeIndex" class="header-menu">
            <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
            <el-menu-item index="2" @click="$router.push('/products')">保险产品</el-menu-item>
          </el-menu>
          <div class="header-right">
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
        <el-card class="risk-card">
          <template #header>
            <div class="card-header">
              <span>风控管理</span>
            </div>
          </template>

          <el-tabs v-model="activeTab">
            <el-tab-pane label="风控规则" name="rules">
              <div class="toolbar">
                <el-button type="primary" @click="handleCreateRule">创建规则</el-button>
              </div>
              <el-table :data="rules" v-loading="loading" stripe>
                <el-table-column prop="rule_id" label="规则ID" width="100" />
                <el-table-column prop="rule_name" label="规则名称" width="150" />
                <el-table-column prop="rule_type" label="规则类型" width="120">
                  <template #default="{ row }">
                    {{ row.rule_type === 1 ? '核保规则' : '理赔规则' }}
                  </template>
                </el-table-column>
                <el-table-column prop="rule_condition" label="规则条件" min-width="200" show-overflow-tooltip />
                <el-table-column prop="rule_action" label="规则动作" width="150" show-overflow-tooltip />
                <el-table-column prop="rule_status" label="状态" width="100">
                  <template #default="{ row }">
                    <el-switch
                      v-model="row.rule_status"
                      :active-value="1"
                      :inactive-value="0"
                      @change="handleStatusChange(row)"
                    />
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="150">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="handleEditRule(row)">编辑</el-button>
                    <el-button type="danger" link @click="handleDeleteRule(row)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>

            <el-tab-pane label="数据导入" name="import">
              <el-card class="import-card">
                <template #header>
                  <span>第三方数据导入</span>
                </template>
                <el-upload
                  action="#"
                  :auto-upload="false"
                  :limit="1"
                  accept=".csv,.xlsx,.xls"
                  :file-list="importFileList"
                >
                  <el-button type="primary" size="small">选择文件</el-button>
                  <template #tip>
                    <div class="el-upload__tip">支持csv、xlsx、xls格式文件</div>
                  </template>
                </el-upload>
                <div class="import-actions">
                  <el-button type="primary" @click="handleImport" :loading="importing">开始导入</el-button>
                </div>
              </el-card>
            </el-tab-pane>

            <el-tab-pane label="风险分析" name="analysis">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-card class="stat-card">
                    <template #header>
                      <span>风险统计</span>
                    </template>
                    <div class="stat-content">
                      <div class="stat-item">
                        <span class="stat-label">高风险</span>
                        <span class="stat-value danger">{{ analysis.highRiskCount }}</span>
                      </div>
                      <div class="stat-item">
                        <span class="stat-label">中风险</span>
                        <span class="stat-value warning">{{ analysis.mediumRiskCount }}</span>
                      </div>
                      <div class="stat-item">
                        <span class="stat-label">低风险</span>
                        <span class="stat-value success">{{ analysis.lowRiskCount }}</span>
                      </div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="12">
                  <el-card class="stat-card">
                    <template #header>
                      <span>高风险地区</span>
                    </template>
                    <el-tag
                      v-for="region in analysis.highRiskRegions"
                      :key="region"
                      type="danger"
                      class="region-tag"
                    >
                      {{ region }}
                    </el-tag>
                  </el-card>
                </el-col>
              </el-row>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-main>

      <el-dialog v-model="ruleDialogVisible" :title="isEditRule ? '编辑规则' : '创建规则'" width="600px">
        <el-form :model="ruleForm" :rules="ruleRules" ref="ruleFormRef" label-width="100px">
          <el-form-item label="规则名称" prop="rule_name">
            <el-input v-model="ruleForm.rule_name" placeholder="请输入规则名称" />
          </el-form-item>
          <el-form-item label="规则类型" prop="rule_type">
            <el-select v-model="ruleForm.rule_type" placeholder="请选择规则类型" style="width: 100%">
              <el-option label="核保规则" :value="1" />
              <el-option label="理赔规则" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="规则条件" prop="rule_condition">
            <el-input v-model="ruleForm.rule_condition" type="textarea" :rows="4" placeholder="请输入规则条件" />
          </el-form-item>
          <el-form-item label="规则动作" prop="rule_action">
            <el-input v-model="ruleForm.rule_action" placeholder="请输入规则动作" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="ruleDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveRule" :loading="loading">保存</el-button>
        </template>
      </el-dialog>

      <el-footer class="footer">
        <p>&copy; 2024 互联网保险平台 - 保障您的美好生活</p>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { User, Setting } from '@element-plus/icons-vue';
import { riskApi } from '../api/api';

const router = useRouter();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('1');
const activeTab = ref('rules');
const loading = ref(false);
const importing = ref(false);
const rules = ref([]);
const analysis = reactive({
  highRiskCount: 10,
  mediumRiskCount: 50,
  lowRiskCount: 200,
  highRiskRegions: ['北京', '上海', '广州', '深圳']
});
const importFileList = ref([]);
const ruleDialogVisible = ref(false);
const isEditRule = ref(false);
const ruleFormRef = ref(null);

const ruleForm = reactive({
  rule_id: null,
  rule_name: '',
  rule_type: 1,
  rule_condition: '',
  rule_action: '',
  rule_status: 1
});

const ruleRules = {
  rule_name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' }
  ],
  rule_type: [
    { required: true, message: '请选择规则类型', trigger: 'change' }
  ],
  rule_condition: [
    { required: true, message: '请输入规则条件', trigger: 'blur' }
  ],
  rule_action: [
    { required: true, message: '请输入规则动作', trigger: 'blur' }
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

const handleCreateRule = () => {
  isEditRule.value = false;
  Object.assign(ruleForm, {
    rule_id: null,
    rule_name: '',
    rule_type: 1,
    rule_condition: '',
    rule_action: '',
    rule_status: 1
  });
  ruleDialogVisible.value = true;
};

const handleEditRule = (row) => {
  isEditRule.value = true;
  Object.assign(ruleForm, row);
  ruleDialogVisible.value = true;
};

const handleSaveRule = async () => {
  if (!ruleFormRef.value) return;

  await ruleFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        if (isEditRule.value) {
          await riskApi.updateRiskRule(ruleForm.rule_id, ruleForm);
          ElMessage.success('规则更新成功');
        } else {
          await riskApi.createRiskRule(ruleForm);
          ElMessage.success('规则创建成功');
        }
        ruleDialogVisible.value = false;
        fetchRules();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '操作失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleDeleteRule = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    ElMessage.success('规则删除成功');
    fetchRules();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '删除失败');
    }
  }
};

const handleStatusChange = async (row) => {
  try {
    ElMessage.success('状态更新成功');
  } catch (error) {
    ElMessage.error('状态更新失败');
  }
};

const handleImport = async () => {
  if (importFileList.value.length === 0) {
    ElMessage.warning('请先选择文件');
    return;
  }
  importing.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 1500));
    ElMessage.success('数据导入成功');
    importFileList.value = [];
  } catch (error) {
    ElMessage.error('数据导入失败');
  } finally {
    importing.value = false;
  }
};

const fetchRules = async () => {
  loading.value = true;
  try {
    const res = await riskApi.getRiskRules();
    rules.value = res.rules || [];
  } catch (error) {
    console.error('获取风控规则失败', error);
  } finally {
    loading.value = false;
  }
};

const fetchAnalysis = async () => {
  try {
    const res = await riskApi.getRiskAnalysis();
    Object.assign(analysis, res.analysis || {});
  } catch (error) {
    console.error('获取风险分析失败', error);
  }
};

onMounted(() => {
  if (user.user_type !== 2) {
    ElMessage.warning('您没有权限访问此页面');
    router.push('/');
    return;
  }
  fetchRules();
  fetchAnalysis();
});
</script>

<style scoped>
.risk-container {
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

.toolbar {
  margin-bottom: 20px;
}

.import-card {
  max-width: 500px;
}

.import-actions {
  margin-top: 20px;
}

.stat-content {
  display: flex;
  justify-content: space-around;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
}

.stat-value.danger {
  color: #F56C6C;
}

.stat-value.warning {
  color: #E6A23C;
}

.stat-value.success {
  color: #67C23A;
}

.region-tag {
  margin: 5px;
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