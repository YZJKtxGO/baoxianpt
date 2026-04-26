<template>
  <div class="refund-review">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>退保审核列表</span>
          <el-select v-model="filterStatus" placeholder="审核状态" clearable style="width: 120px">
            <el-option label="待审核" :value="1" />
            <el-option label="审核中" :value="2" />
            <el-option label="已通过" :value="3" />
            <el-option label="已拒绝" :value="4" />
          </el-select>
        </div>
      </template>

      <el-table :data="refundList" v-loading="loading" stripe>
        <el-table-column prop="refund_id" label="退保ID" width="100" />
        <el-table-column prop="order_id" label="订单号" width="180" />
        <el-table-column prop="product_name" label="产品名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="user_name" label="申请人" width="120" />
        <el-table-column prop="refund_amount" label="退保金额" width="120">
          <template #default="{ row }">¥{{ row.refund_amount }}</template>
        </el-table-column>
        <el-table-column prop="refund_reason" label="退保原因" min-width="150" show-overflow-tooltip />
        <el-table-column prop="refund_status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.refund_status)">{{ getStatusText(row.refund_status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="apply_time" label="申请时间" width="180">
          <template #default="{ row }">{{ formatDate(row.apply_time) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleReview(row)" v-if="row.refund_status === 1">审核</el-button>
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

    <el-dialog v-model="reviewDialogVisible" title="退保审核" width="600px">
      <el-form :model="reviewForm" :rules="reviewRules" ref="reviewFormRef" label-width="120px">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="退保ID">{{ currentRow?.refund_id }}</el-descriptions-item>
          <el-descriptions-item label="订单号">{{ currentRow?.order_id }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ currentRow?.product_name }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ currentRow?.user_name }}</el-descriptions-item>
          <el-descriptions-item label="退保金额"><span style="color: #F56C6C; font-weight: bold">¥{{ currentRow?.refund_amount }}</span></el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ formatDate(currentRow?.apply_time) }}</el-descriptions-item>
          <el-descriptions-item label="退保原因" :span="2">{{ currentRow?.refund_reason }}</el-descriptions-item>
        </el-descriptions>
        <el-divider />
        <el-form-item label="审核结果" prop="refund_status">
          <el-radio-group v-model="reviewForm.refund_status">
            <el-radio :label="3">通过</el-radio>
            <el-radio :label="4">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见" prop="review_comment">
          <el-input v-model="reviewForm.review_comment" type="textarea" :rows="3" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitReview" :loading="loading">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="退保详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="退保ID">{{ currentRow?.refund_id }}</el-descriptions-item>
        <el-descriptions-item label="订单号">{{ currentRow?.order_id }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentRow?.product_name }}</el-descriptions-item>
        <el-descriptions-item label="申请人">{{ currentRow?.user_name }}</el-descriptions-item>
        <el-descriptions-item label="退保金额">¥{{ currentRow?.refund_amount }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ formatDate(currentRow?.apply_time) }}</el-descriptions-item>
        <el-descriptions-item label="退保原因" :span="2">{{ currentRow?.refund_reason }}</el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag :type="getStatusType(currentRow?.refund_status)">{{ getStatusText(currentRow?.refund_status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ currentRow?.review_time ? formatDate(currentRow.review_time) : '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核意见" :span="2">{{ currentRow?.review_comment || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { refundApi } from '../../api/api';

const refundList = ref([]);
const loading = ref(false);
const filterStatus = ref(null);
const reviewDialogVisible = ref(false);
const detailDialogVisible = ref(false);
const currentRow = ref(null);
const reviewFormRef = ref(null);

const pagination = reactive({ page: 1, pageSize: 10, total: 0 });

const reviewForm = reactive({ refund_status: null, review_comment: '' });

const reviewRules = {
  refund_status: [{ required: true, message: '请选择审核结果', trigger: 'change' }]
};

const getStatusType = (status) => {
  const types = { 1: 'warning', 2: 'info', 3: 'success', 4: 'danger' };
  return types[status] || 'info';
};

const getStatusText = (status) => {
  const texts = { 1: '待审核', 2: '审核中', 3: '已通过', 4: '已拒绝' };
  return texts[status] || '未知';
};

const formatDate = (date) => { if (!date) return ''; return new Date(date).toLocaleString(); };

const handleReview = (row) => {
  currentRow.value = row;
  Object.assign(reviewForm, { refund_status: null, review_comment: '' });
  reviewDialogVisible.value = true;
};

const handleDetail = (row) => { currentRow.value = row; detailDialogVisible.value = true; };

const handleSubmitReview = async () => {
  if (!reviewFormRef.value) return;
  await reviewFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        await refundApi.reviewRefund(currentRow.value.refund_id, reviewForm);
        ElMessage.success('审核提交成功');
        reviewDialogVisible.value = false;
        fetchRefundList();
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '审核提交失败');
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleSizeChange = () => { pagination.page = 1; fetchRefundList(); };
const handlePageChange = () => { fetchRefundList(); };

const fetchRefundList = async () => {
  loading.value = true;
  try {
    const res = await refundApi.getRefundList({ page: pagination.page, pageSize: pagination.pageSize, refund_status: filterStatus.value });
    refundList.value = res.list || [];
    pagination.total = res.total || 0;
  } catch (error) {
    console.error('获取退保列表失败', error);
  } finally {
    loading.value = false;
  }
};

watch(filterStatus, () => { pagination.page = 1; fetchRefundList(); });

onMounted(() => { fetchRefundList(); });
</script>

<style scoped>
.refund-review { padding: 0; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>