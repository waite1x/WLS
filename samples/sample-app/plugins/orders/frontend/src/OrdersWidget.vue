<script setup lang="ts">
import { useWls } from '@wls-dev/sdk'
import { ref, onMounted } from 'vue'
const { http } = useWls()
const count = ref<number | null>(null)
onMounted(async () => {
  try {
    count.value = (await http.get<unknown[]>('/api/orders')).length
  } catch {
    count.value = null
  }
})
</script>
<template>
  <el-card shadow="never"
    ><template #header>订单插件 · 工作台扩展</template>
    <p>
      当前订单：<strong>{{ count ?? '—' }}</strong>
    </p>
    <router-link to="/plugins/orders/list">查看订单</router-link>
  </el-card>
</template>
