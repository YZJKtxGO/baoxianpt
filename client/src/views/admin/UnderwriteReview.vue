<template>
  <div class="underwrite-review">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>核保审核列表</span>
          <el-select v-model="filterStatus" placeholder="审核状态" clearable style="width: 120px">
            <el-option label="待审核" :value="1" />
            <el-option label="通过" :value="2" />
            <el-option label="拒绝" :value="3" />
          </el-select>
        </div>
      </template>

      <el-table :data="underwriteList" v-loading="loading" stripe>
        <el-table-column prop="trigger_id" label="触发ID" width="100" />
        <el-table-column prop="order_id" label="订单号" width="180" />
        <el-table-column prop="product_name" label="产品名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="user_name" label="投保人" width="120" />
        <el-table-column prop="insured_name" label="被保险人" width="120" />
        <el-table-column prop="insured_id_card" label="身份证号" width="180" />
        <el-table-column prop="trigger_type" label="触发类型" width="100">
          <template #default="{ row }">{{ row.trigger_type === 1 ? '自动触发' : '人工触发' }}</template>
        </el-table-column>
        <el-table-column prop="trigger_reason" label="触发原因" min-width="150" show-overflow-tooltip />
        <el-table-column prop="underwrite_status" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.underwrite_status)">{{ getStatusText(row.underwrite_status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="underwrite_time" label="审核时间" width="180">
          <template #default="{ row }">{{ row.underwrite_time ? formatDate(row.underwrite_time) : '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleReview(row)" v-if="row.underwrite_status === 1">审核</el-button>
            <el-button type="info" link @click="handleDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        style="margin-top: 20px"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>

    <el-dialog v-model="reviewDialogVisible" title="核保审核" width="600px">
      <el-form :model="reviewForm" :rules="reviewRules" ref="reviewFormRef" label-width="120px">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ currentRow?.order_id }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ currentRow?.product_name }}</el-descriptions-item>
          <el-descriptions-item label="投保人">{{ currentRow?.user_name }}</el-descriptions-item>
          <el-descriptions-item label="被保险人">{{ currentRow?.insured_name }}</el-descriptions-item>
          <el-descriptions-item label="身份证号">{{ currentRow?.insured_id_card }}</el-descriptions-item>
          <el-descriptions-item label="触发类型">{{ currentRow?.trigger_type === 1 ? '自动触发' : '人工触发' }}</el-descriptions-item>
          <el-descriptions-item label="触发原因" :span="2">{{ currentRow?.trigger_reason }}</el-descriptions-item>
        </el-descriptions>
        <el-divider />
        <el-form-item label="审核结果" prop="underwrite_status">
          <el-radio-group v-model="reviewForm.underwrite_status">
            <el-radio :label="2">通过</el-radio>
            <el-radio :label="3">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见" prop="underwrite_comment">
          <el-input v-model="reviewForm.underwrite_comment" type="textarea" :rows="3" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitReview" :loading="loading">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="核保详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="触发ID">{{ currentRow?.trigger_id }}</el-descriptions-item>
        <el-descriptions-item label="订单号">{{ currentRow?.order_id }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentRow?.product_name }}</el-descriptions-item>
        <el-descriptions-item label="投保人">{{ currentRow?.user_name }}</el-descriptions-item>
        <el-descriptions-item label="被保险人">{{ currentRow?.insured_name }}</el-descriptions-item>
        <el-descriptions-item label="身份证号">{{ currentRow?.insured_id_card }}</el-descriptions-item>
        <el-descriptions-item label="触发类型">{{ currentRow?.trigger_type === 1 ? '自动触发' : '人工触发' }}</el-descriptions-item>
        <el-descriptions-item label="触发原因">{{ currentRow?.trigger_reason }}</el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag :type="getStatusType(currentRow?.underwrite_status)">{{ getStatusText(currentRow?.underwrite_status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ currentRow?.underwrite_time ? formatDate(currentRow.underwrite_time) : '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核意见" :span="2">{{ currentRow?.underwrite_comment || '-' }}</el-descriptions-item>
        <el-descriptions-item label="核保员">{{ currentRow?.underwriter_name || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { underwriteApi } from '../../api/api';

const underwriteList = ref([]);
const loading = ref(false);
const filterStatus = ref(null);
const reviewDialogVisible = ref(false);
const detailDialogVisible = ref(false);
const currentRow = ref(null);
const reviewFormRef = ref(null);

const pagination = reactive({ page: 1, pageSize: 10, total: 0 });

const reviewForm = reactive({ underwrite_status: null, underwrite_comment: '' });

const reviewRules = {
  underwrite_status: [{ required: true, message: '请选择审核结果', trigger: 'change' }]
};

const getStatusType = (status) => {
  const types = { 1: 'warning', 2: 'success', 3: 'danger' };
  return types[status] || 'info';
};

const getStatusText = (status) => {
  const texts = { 1: '待审核', 2: '通过', 3: '拒绝' };
  return texts[status] || '未知';
};

const formatDate = (date) => { if (!date) return ''; return new Date(date).toLocaleString(); };

const handleReview = (row) => {
  currentRow.value = row;
  Object.assign(reviewForm, { underwrite_status: null, underwrite_comment: '' });
  reviewDialogVisible.value = true;
};

const handleDetail = (row) => { currentRow.value = row; detailDialogVisible.value = true; };

const handleSubmitReview = async () => {
  if (!reviewFormRef.value) return;
  await reviewFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        await underwriteApi.reviewUnderwrite(currentRow.value.trigger_id, reviewForm);
        ElMessage.success('审核提交成功');
        reviewDialogVisible.value = false;
        fetchUnderwriteList();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '审核提交失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleSizeChange = () => { pagination.page = 1; fetchUnderwriteList(); };
const handlePageChange = () => { fetchUnderwriteList(); };

const fetchUnderwriteList = async () => {
  loading.value = true;
  try {
    const res = await underwriteApi.getUnderwriteList({ page: pagination.page, pageSize: pagination.pageSize, underwrite_status: filterStatus.value });
    underwriteList.value = res.list || [];
    pagination.total = res.total || 0;
  } catch (error) {
    console.error('获取核保列表失败', error);
  } finally {
    loading.value = false;
  }
};

watch(filterStatus, () => { pagination.page = 1; fetchUnderwriteList(); });

onMounted(() => { fetchUnderwriteList(); });
</script>

<style scoped>
.underwrite-review { padding: 0; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>