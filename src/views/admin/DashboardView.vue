<template>
  <div class="dashboard">
    <el-row :gutter="16" class="stats-row">
      <el-col :xs="12" :sm="6"><StatCard icon="Document" :label="$t('admin.totalArticles')" :value="adminStore.stats.totalArticles" color="#409EFF" /></el-col>
      <el-col :xs="12" :sm="6"><StatCard icon="User" :label="$t('admin.totalUsers')" :value="adminStore.stats.totalUsers" color="#67C23A" /></el-col>
      <el-col :xs="12" :sm="6"><StatCard icon="ChatDotRound" :label="$t('admin.totalComments')" :value="adminStore.stats.totalComments" color="#E6A23C" /></el-col>
      <el-col :xs="12" :sm="6"><StatCard icon="View" :label="$t('admin.todayViews')" :value="adminStore.stats.todayViews" color="#F56C6C" /></el-col>
    </el-row>
    <el-row :gutter="16" class="charts-row">
      <el-col :sm="16"><ChartPanel :title="$t('admin.articleViews')" :option="viewsChartOption" :height="300" /></el-col>
      <el-col :sm="8"><ChartPanel :title="$t('admin.topCategories')" :option="categoryChartOption" :height="300" /></el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import StatCard from '@/components/admin/StatCard.vue'
import ChartPanel from '@/components/admin/ChartPanel.vue'

const adminStore = useAdminStore()
const viewsChartOption = computed(() => ({ tooltip: { trigger: 'axis' }, xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }, yAxis: { type: 'value' }, series: [{ name: 'Views', type: 'line', smooth: true, data: [120, 200, 150, 80, 70, 110, 130], areaStyle: { opacity: 0.1 } }] }))
const categoryChartOption = computed(() => ({ tooltip: { trigger: 'item' }, series: [{ type: 'pie', radius: ['40%', '70%'], data: [{ name: 'Tech', value: 1048 }, { name: 'Finance', value: 735 }, { name: 'Sports', value: 580 }, { name: 'Life', value: 484 }] }] }))
onMounted(() => adminStore.fetchStats())
</script>

<style scoped lang="scss">
.dashboard { padding: $spacing-md; }
.stats-row, .charts-row { margin-bottom: $spacing-lg; }
.stats-row .el-col { margin-bottom: $spacing-sm; }
</style>
