<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'

const props = defineProps<{ pluginId: string }>()
const error = ref<unknown>()

onErrorCaptured((cause, _instance, info) => {
  error.value = cause
  console.error(`Plugin ${props.pluginId} runtime error (${info})`, cause)
  // Stop the error from reaching the host application's global error handler.
  return false
})

function retry() {
  error.value = undefined
}
</script>

<template>
  <div v-if="error" class="plugin-error" role="alert">
    <strong>插件暂时不可用</strong>
    <span>{{ props.pluginId }}</span>
    <button type="button" @click="retry">重试</button>
  </div>
  <slot v-else />
</template>

<style scoped>
.plugin-error {
  display: grid;
  gap: 8px;
  justify-items: start;
  padding: 22px;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
}
.plugin-error span {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
.plugin-error button {
  padding: 5px 10px;
  color: var(--el-color-primary);
  background: transparent;
  border: 1px solid var(--el-color-primary);
  border-radius: 4px;
  cursor: pointer;
}
</style>
