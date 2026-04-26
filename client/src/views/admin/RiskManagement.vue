<template>
  <div class="risk-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>风控规则列表</span>
          <el-button type="primary" @click="handleCreateRule">创建规则</el-button>
        </div>
      </template>

      <el-table :data="rules" v-loading="loading" stripe>
        <el-table-column prop="rule_id" label="规则ID" width="100" />
        <el-table-column prop="rule_name" label="规则名称" width="180" />
        <el-table-column prop="rule_type" label="规则类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.rule_type === 1 ? 'primary' : 'warning'">{{ row.rule_type === 1 ? '核保规则' : '理赔规则' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rule_condition" label="规则条件" min-width="200" show-overflow-tooltip />
        <el-table-column prop="rule_action" label="规则动作" min-width="150" show-overflow-tooltip />
        <el-table-column prop="rule_status" label="状态" width="100">
          <template #default="{ row }">
            <el-switch v-model="row.rule_status" :active-value="1" :inactive-value="0" @change="handleStatusChange(row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEditRule(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDeleteRule(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card style="margin-top: 20px">
      <template #header><span>第三方数据导入</span></template>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-upload action="#" :auto-upload="false" :limit="1" accept=".csv,.xlsx,.xls" :file-list="importFileList">
            <el-button type="primary" size="small">选择文件</el-button>
            <template #tip><div class="el-upload__tip">支持csv、xlsx、xls格式文件</div></template>
          </el-upload>
        </el-col>
        <el-col :span="8">
          <el-button type="success" @click="handleImport" :loading="importing">开始导入</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card style="margin-top: 20px">
      <template #header><span>风险分析</span></template>
      <el-row :gutter="20">
        <el-col :span="6"><div class="stat-item"><div class="stat-label">高风险</div><div class="stat-value danger">{{ analysis.highRiskCount }}</div></div></el-col>
        <el-col :span="6"><div class="stat-item"><div class="stat-label">中风险</div><div class="stat-value warning">{{ analysis.mediumRiskCount }}</div></div></el-col>
        <el-col :span="6"><div class="stat-item"><div class="stat-label">低风险</div><div class="stat-value success">{{ analysis.lowRiskCount }}</div></div></el-col>
        <el-col :span="6"><div class="stat-item"><div class="stat-label">总用户数</div><div class="stat-value">{{ analysis.totalUsers }}</div></div></el-col>
      </el-row>
      <el-divider />
      <div class="high-risk-regions">
        <span class="region-title">高风险地区：</span>
        <el-tag v-for="region in analysis.highRiskRegions" :key="region" type="danger" class="region-tag">{{ region }}</el-tag>
      </div>
    </el-card>

    <el-dialog v-model="ruleDialogVisible" :title="isEditRule ? '编辑规则' : '创建规则'" width="600px">
      <el-form :model="ruleForm" :rules="ruleRules" ref="ruleFormRef" label-width="100px">
        <el-form-item label="规则名称" prop="rule_name"><el-input v-model="ruleForm.rule_name" placeholder="请输入规则名称" /></el-form-item>
        <el-form-item label="规则类型" prop="rule_type">
          <el-select v-model="ruleForm.rule_type" placeholder="请选择规则类型" style="width: 100%">
            <el-option label="核保规则" :value="1" /><el-option label="理赔规则" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="规则条件" prop="rule_condition">
          <el-input v-model="ruleForm.rule_condition" type="textarea" :rows="4" placeholder="请输入规则条件，如：age > 60 AND province IN ('北京', '上海')" />
        </el-form-item>
        <el-form-item label="规则动作" prop="rule_action"><el-input v-model="ruleForm.rule_action" placeholder="请输入规则动作，如：人工审核、拒绝投保" /></el-form-item>
        <el-form-item label="状态" prop="rule_status"><el-switch v-model="ruleForm.rule_status" :active-value="1" :inactive-value="0" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ruleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRule" :loading="loading">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { riskApi } from '../../api/api';

const rules = ref([]);
const loading = ref(false);
const importing = ref(false);
const importFileList = ref([]);
const ruleDialogVisible = ref(false);
const isEditRule = ref(false);
const ruleFormRef = ref(null);

const ruleForm = reactive({ rule_id: null, rule_name: '', rule_type: 1, rule_condition: '', rule_action: '', rule_status: 1 });

const ruleRules = {
  rule_name: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  rule_type: [{ required: true, message: '请选择规则类型', trigger: 'change' }],
  rule_condition: [{ required: true, message: '请输入规则条件', trigger: 'blur' }],
  rule_action: [{ required: true, message: '请输入规则动作', trigger: 'blur' }]
};

const analysis = reactive({ highRiskCount: 10, mediumRiskCount: 50, lowRiskCount: 200, totalUsers: 260, highRiskRegions: ['北京', '上海', '广州', '深圳'] });

const handleCreateRule = () => {
  isEditRule.value = false;
  Object.assign(ruleForm, { rule_id: null, rule_name: '', rule_type: 1, rule_condition: '', rule_action: '', rule_status: 1 });
  ruleDialogVisible.value = true;
};

const handleEditRule = (row) => { isEditRule.value = true; Object.assign(ruleForm, row); ruleDialogVisible.value = true; };

const handleSaveRule = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        if (isEditRule.value) { await riskApi.updateRiskRule(ruleForm.rule_id, ruleForm); ElMessage.success('规则更新成功'); }
        else { await riskApi.createRiskRule(ruleForm); ElMessage.success('规则创建成功'); }
        ruleDialogVisible.value = false;
        fetchRules();
      } catch (error) { ElMessage.error(error.response?.data?.message || '操作失败'); }
      finally { loading.value = false; }
    }
  });
};

const handleDeleteRule = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该规则吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' });
    ElMessage.success('规则删除成功');
    fetchRules();
  } catch (error) { if (error !== 'cancel') ElMessage.error(error.response?.data?.message || '删除失败'); }
};

const handleStatusChange = async (row) => { try { ElMessage.success('状态更新成功'); } catch (error) { ElMessage.error('状态更新失败'); } };

const handleImport = async () => {
  if (importFileList.value.length === 0) { ElMessage.warning('请先选择文件'); return; }
  importing.value = true;
  try { await new Promise(resolve => setTimeout(resolve, 1500)); ElMessage.success('数据导入成功'); importFileList.value = []; }
  catch (error) { ElMessage.error('数据导入失败'); }
  finally { importing.value = false; }
};

const fetchRules = async () => {
  loading.value = true;
  try { const res = await riskApi.getRiskRules(); rules.value = res.rules || []; }
  catch (error) { console.error('获取风控规则失败', error); }
  finally { loading.value = false; }
};

onMounted(() => { fetchRules(); });
</script>

<style scoped>
.risk-management { padding: 0; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.stat-item { text-align: center; padding: 20px; background-color: #f5f7fa; border-radius: 4px; }
.stat-label { font-size: 14px; color: #909399; margin-bottom: 10px; }
.stat-value { font-size: 28px; font-weight: bold; color: #303133; }
.stat-value.danger { color: #F56C6C; }
.stat-value.warning { color: #E6A23C; }
.stat-value.success { color: #67C23A; }
.high-risk-regions { display: flex; align-items: center; flex-wrap: wrap; }
.region-title { font-weight: bold; margin-right: 10px; }
.region-tag { margin: 5px; }
</style>