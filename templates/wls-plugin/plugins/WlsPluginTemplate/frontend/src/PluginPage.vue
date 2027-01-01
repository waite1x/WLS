<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useWls } from '@wls-dev/sdk';
import { WlsPage } from '@wls-dev/ui';

const { http } = useWls();
const message = ref('');
onMounted(async () => {
  try {
    message.value = (
      await http.get<{ message: string }>('/api/plugins/wls-example')
    ).message;
  } catch {
    message.value = '插件 API 暂不可用';
  }
});
</script>

<template>
  <WlsPage title="WlsPluginTemplate">
    <el-card>{{ message }}</el-card>
  </WlsPage>
</template>
