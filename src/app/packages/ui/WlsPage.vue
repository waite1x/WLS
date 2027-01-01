<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>
<template>
  <section class="wls-page">
    <header class="wls-page-head">
      <div>
        <h1>{{ title }}</h1>
        <p v-if="description">{{ description }}</p>
      </div>
      <slot name="actions" />
    </header>
    <slot />
  </section>
</template>
<style scoped>
.wls-page {
  max-width: 1240px;
  margin: 0 auto;
}
.wls-page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
  gap: 16px;
}
h1 {
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.02em;
  margin: 0 0 6px;
  font-weight: 650;
}
p {
  margin: 0;
  color: var(--el-text-color-secondary);
  font-size: 13px;
}
</style>
