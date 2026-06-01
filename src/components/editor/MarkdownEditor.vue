<template>
  <div class="markdown-editor">
    <div class="toolbar">
      <el-button-group>
        <el-button text @click="insert('**', '**')"><strong>B</strong></el-button>
        <el-button text @click="insert('*', '*')"><em>I</em></el-button>
        <el-button text @click="insert('~~', '~~')"><s>S</s></el-button>
        <el-button text @click="insert('\n## ', '')">H2</el-button>
        <el-button text @click="insert('\n### ', '')">H3</el-button>
        <el-button text @click="insert('\n- ', '')">UL</el-button>
        <el-button text @click="insert('\n1. ', '')">OL</el-button>
        <el-button text @click="insert('\n> ', '')">Q</el-button>
        <el-button text @click="insert('\n```\n', '\n```')">{ }</el-button>
        <el-button text @click="insert('[', '](url)')">Link</el-button>
        <el-button text @click="insert('![](', ')')">Img</el-button>
      </el-button-group>
    </div>
    <div class="editor-body">
      <textarea ref="textareaRef" v-model="content" class="editor-input" placeholder="Write in Markdown..." @input="$emit('update:modelValue', content)" />
      <div class="editor-preview">
        <RichText :content="content" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import RichText from '@/components/common/RichText.vue'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [val: string] }>()

const textareaRef = ref<HTMLTextAreaElement>()
const content = ref(props.modelValue)

watch(() => props.modelValue, (val) => { content.value = val })

function insert(before: string, after: string) {
  const ta = textareaRef.value
  if (!ta) return
  const start = ta.selectionStart
  const end = ta.selectionEnd
  const selected = content.value.substring(start, end)
  const replacement = before + (selected || 'text') + after
  content.value = content.value.substring(0, start) + replacement + content.value.substring(end)
  emit('update:modelValue', content.value)
  ta.focus()
}
</script>

<style scoped lang="scss">
.markdown-editor { display: flex; flex-direction: column; border: 1px solid var(--el-border-color); border-radius: $border-radius; overflow: hidden; }
.toolbar { padding: $spacing-sm; border-bottom: 1px solid var(--el-border-color); background: var(--el-fill-color-light); }
.editor-body { display: flex; flex: 1; min-height: 500px; }
.editor-input {
  flex: 1;
  border: none;
  resize: none;
  padding: $spacing-md;
  font-family: 'Fira Code', monospace;
  font-size: 0.95rem;
  line-height: 1.6;
  outline: none;
  background: var(--el-bg-color);
  color: var(--el-text-color-primary);
}
.editor-preview { flex: 1; padding: $spacing-md; border-left: 1px solid var(--el-border-color); overflow-y: auto; background: var(--el-bg-color); }
@media (max-width: $breakpoint-md) {
  .editor-body { flex-direction: column; }
  .editor-preview { border-left: none; border-top: 1px solid var(--el-border-color); }
}
</style>
