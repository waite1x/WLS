<script setup lang="ts">
import { WlsPage } from '@wls-dev/ui'
import { results, widgets } from './registry'
import PluginErrorBoundary from './PluginErrorBoundary.vue'
</script>
<template>
  <WlsPage title="工作台" description="共享 Vue 运行时 · ASP.NET Core 模块化宿主">
    <div class="metrics">
      <el-card shadow="never"
        ><div class="metric-label">已发现插件</div>
        <div class="metric-value">{{ results.length }}</div></el-card
      >
      <el-card shadow="never"
        ><div class="metric-label">正常加载</div>
        <div class="metric-value">
          {{ results.filter((x) => x.status === '已加载').length }}
        </div></el-card
      >
      <el-card shadow="never"
        ><div class="metric-label">共享框架</div>
        <div class="metric-value">Vue 3</div></el-card
      >
    </div>
    <el-card shadow="never" class="panel"
      ><template #header><strong>插件状态</strong></template>
      <el-table :data="results" empty-text="没有安装插件">
        <el-table-column prop="name" label="模块" />
        <el-table-column prop="id" label="标识" />
        <el-table-column label="状态"
          ><template #default="{ row }"
            ><el-tag :type="row.status === '已加载' ? 'success' : 'danger'">{{
              row.status
            }}</el-tag></template
          ></el-table-column
        >
        <el-table-column prop="detail" label="说明" />
      </el-table>
    </el-card>
    <div class="widgets">
      <PluginErrorBoundary v-for="w in widgets" :key="w.id" :plugin-id="w.pluginId">
        <component :is="w.component" />
      </PluginErrorBoundary>
    </div>
  </WlsPage>
</template>
