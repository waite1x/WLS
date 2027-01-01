<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import { defineStore } from 'pinia'
import { WlsPage } from '@wls-dev/ui'
import { useWls } from '@wls-dev/sdk'
import StatusCell from './StatusCell'
interface Order {
  id: number
  name: string
  amount: number
  status: string
}
const useOrders = defineStore('wls:orders', () => {
  const items = ref<Order[]>([])
  return { items }
})
const store = useOrders()
const { http } = useWls()
const filter = ref(''),
  loading = ref(false),
  visible = ref(false),
  name = ref(''),
  amount = ref(100)
const rows = computed(() => store.items.filter((x) => x.name.includes(filter.value)))
async function load() {
  loading.value = true
  try {
    store.items = await http.get<Order[]>('/api/orders')
  } catch (e) {
    ElMessage.error(String(e))
  } finally {
    loading.value = false
  }
}
async function save() {
  try {
    await http.post('/api/orders', { name: name.value, amount: amount.value })
    visible.value = false
    name.value = ''
    await load()
    ElMessage.success('订单已创建')
  } catch (e) {
    ElMessage.error(String(e))
  }
}
async function approve(id: number) {
  try {
    await http.post('/api/orders/' + id + '/approve')
    await load()
    ElMessage.success('审核完成')
  } catch (e) {
    ElMessage.error(String(e))
  }
}
onMounted(load)
</script>
<template>
  <WlsPage title="订单管理" description="独立插件页面 · 共享 Element Plus、Pinia 和平台 HTTP 服务">
    <template #actions
      ><el-button type="primary" :icon="Plus" @click="visible = true">新增订单</el-button></template
    >
    <el-card shadow="never">
      <div class="filters">
        <el-input
          v-model="filter"
          placeholder="按名称搜索"
          clearable
          style="max-width: 260px"
        /><el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
      <el-table :data="rows" v-loading="loading" row-key="id">
        <el-table-column prop="id" label="编号" width="95" />
        <el-table-column prop="name" label="订单名称" min-width="180" />
        <el-table-column label="金额" width="140"
          ><template #default="{ row }">¥ {{ row.amount.toFixed(2) }}</template></el-table-column
        >
        <el-table-column label="状态" width="130"
          ><template #default="{ row }"><StatusCell :status="row.status" /></template
        ></el-table-column>
        <el-table-column label="操作" width="100"
          ><template #default="{ row }"
            ><el-button
              link
              type="primary"
              :disabled="row.status === '已审核'"
              @click="approve(row.id)"
              >审核</el-button
            ></template
          ></el-table-column
        >
      </el-table>
    </el-card>
    <el-dialog v-model="visible" title="新增订单" width="420px">
      <el-form label-position="top"
        ><el-form-item label="订单名称"><el-input v-model="name" /></el-form-item>
        <el-form-item label="金额"
          ><el-input-number v-model="amount" :min="1" :precision="2" /></el-form-item
      ></el-form>
      <template #footer
        ><el-button @click="visible = false">取消</el-button
        ><el-button type="primary" :disabled="!name.trim() || !amount" @click="save"
          >保存</el-button
        ></template
      >
    </el-dialog>
  </WlsPage>
</template>
<style scoped>
.filters {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
