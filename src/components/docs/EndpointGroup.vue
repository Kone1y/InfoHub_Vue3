<template>
  <div class="endpoint-group">
    <h2>{{ group.name }}</h2>
    <p class="group-desc">{{ group.description }}</p>
    <EndpointCard v-for="ep in group.endpoints" :key="ep.method + ep.path" v-bind="ep" />
  </div>
</template>

<script setup lang="ts">
import EndpointCard from './EndpointCard.vue'

interface EndpointParam {
  name: string
  type: string
  required: boolean
  description: string
}

interface Endpoint {
  method: string
  path: string
  description: string
  params: EndpointParam[]
  response: string
}

interface EndpointGroupData {
  name: string
  description: string
  endpoints: Endpoint[]
}

defineProps<{ group: EndpointGroupData }>()
</script>

<style scoped lang="scss">
.endpoint-group {
  margin-bottom: $spacing-xl;
  h2 { margin-bottom: $spacing-xs; }
  .group-desc { color: var(--el-text-color-secondary); margin-bottom: $spacing-md; }
}
</style>
