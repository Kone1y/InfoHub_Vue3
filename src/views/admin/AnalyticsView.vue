<template>
  <div class="analytics-view">
    <div class="toolbar">
      <el-date-picker v-model="dateRange" type="daterange" range-separator="-" start-placeholder="开始" end-placeholder="结束" @change="loadData" />
    </div>
    <el-row :gutter="16">
      <el-col :span="16"><ChartPanel :title="$t('admin.analytics.viewsOverTime')" :option="viewsOption" :height="350" /></el-col>
      <el-col :span="8"><ChartPanel :title="$t('admin.analytics.categoryDistribution')" :option="categoryOption" :height="350" /></el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getAnalytics } from '@/api/admin'
import ChartPanel from '@/components/admin/ChartPanel.vue'
import dayjs from 'dayjs'

const dateRange = ref<[Date, Date]>([dayjs().subtract(30, 'day').toDate(), new Date()])
const viewsData = ref<Array<{ date: string; count: number }>>([])
const categoryData = ref<Array<{ name: string; count: number }>>([])

const viewsOption = computed(() => ({ tooltip: { trigger: 'axis' }, xAxis: { type: 'category', data: viewsData.value.map((d) => d.date) }, yAxis: { type: 'value' }, series: [{ type: 'line', smooth: true, data: viewsData.value.map((d) => d.count), areaStyle: { opacity: 0.1 } }] }))
const categoryOption = computed(() => ({ series: [{ type: 'pie', radius: ['40%', '70%'], data: categoryData.value }] }))

async function loadData() {
  if (!dateRange.value) return
  const [start, end] = dateRange.value
  const res = await getAnalytics({ startDate: dayjs(start).format('YYYY-MM-DD'), endDate: dayjs(end).format('YYYY-MM-DD') })
  viewsData.value = res.data.data.views
  categoryData.value = res.data.data.categories
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.analytics-view { padding: $spacing-md; }
.toolbar { display: flex; gap: $spacing-md; margin-bottom: $spacing-lg; align-items: center; }
</style>
