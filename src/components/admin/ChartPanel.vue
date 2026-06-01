<template>
  <el-card shadow="hover">
    <template #header><span>{{ title }}</span></template>
    <v-chart :option="option" autoresize :style="{ height: height + 'px' }" />
  </el-card>
</template>

<script setup lang="ts">
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'

use([CanvasRenderer, LineChart, BarChart, PieChart, GridComponent, TooltipComponent, LegendComponent])

defineProps<{ title: string; option: Record<string, unknown>; height?: number }>()
</script>
