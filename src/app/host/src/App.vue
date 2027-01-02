<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Grid, Box } from '@element-plus/icons-vue'
import { menus, results } from './registry'
import PluginErrorBoundary from './PluginErrorBoundary.vue'
const route = useRoute()
</script>
<template>
  <div class="shell">
    <aside>
      <div class="brand">
        <span class="logo">W</span>
        <div><strong>WLS</strong><small>模块化平台</small></div>
      </div>
      <div class="nav-title">工作空间</div>
      <router-link class="nav" :class="{ active: route.name === 'home' }" :to="{ name: 'home' }"
        ><el-icon><Grid /></el-icon>工作台</router-link
      >
      <div class="nav-title">业务模块</div>
      <router-link
        v-for="m in menus"
        :key="m.id"
        class="nav"
        :class="{ active: route.path === m.to }"
        :to="m.to"
        ><el-icon><Box /></el-icon>{{ m.title }}</router-link
      >
      <div class="side-foot">
        <span class="dot"></span>
        {{ results.filter((x) => x.status === '已加载').length }} 个插件已加载
      </div>
    </aside>
    <div class="content">
      <header class="top">
        <span>工作空间 <b>/</b> {{ route.name === 'home' ? '工作台' : '业务模块' }}</span
        ><span class="version">WLS 0.1.0</span>
      </header>
      <main>
        <router-view v-slot="{ Component, route: viewRoute }">
          <PluginErrorBoundary
            v-if="viewRoute.meta.wlsPluginId"
            :plugin-id="String(viewRoute.meta.wlsPluginId)"
          >
            <component :is="Component" />
          </PluginErrorBoundary>
          <component v-else :is="Component" />
        </router-view>
      </main>
    </div>
  </div>
</template>
