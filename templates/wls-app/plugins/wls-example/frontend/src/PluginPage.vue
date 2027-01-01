<script setup lang="ts">
import { ref } from 'vue'

const message = ref('Loading plugin API...')
fetch('/api/plugins/wls-example')
  .then((response) => response.json())
  .then((result) => {
    message.value = result.message
  })
  .catch(() => {
    message.value = 'The plugin API is unavailable.'
  })
</script>

<template>
  <section class="page">
    <h1>WlsAppTemplate Plugin</h1>
    <p>{{ message }}</p>
  </section>
</template>

<style scoped>
.page {
  padding: 24px;
}
</style>
