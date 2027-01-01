<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { WlsPage } from '@wls-dev/ui'
import { useWls } from '@wls-dev/sdk'

const { http } = useWls()
const info = ref<{ version: string; runtimeVersion: string; builtIn: boolean }>()
onMounted(async () => {
  info.value = await http.get('/api/wls/system')
})
</script>
<template>
  <WlsPage title="系统信息" description="平台 NuGet 内置模块">
    <el-card shadow="never">
      <el-descriptions v-if="info" :column="1" border>
        <el-descriptions-item label="平台版本">{{ info.version }}</el-descriptions-item>
        <el-descriptions-item label="运行时版本">{{ info.runtimeVersion }}</el-descriptions-item>
        <el-descriptions-item label="模块来源">平台内置插件</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </WlsPage>
</template>
