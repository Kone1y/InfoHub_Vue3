<template>
  <div class="markdown-body" v-html="rendered" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import 'highlight.js/styles/github-dark.css'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  highlight(str: string, lang: string) {
    if (lang && hljs.getLanguage(lang)) {
      return `<pre class="hljs"><code>${hljs.highlight(str, { language: lang }).value}</code></pre>`
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`
  },
})

const props = defineProps<{ content: string }>()
const rendered = computed(() => md.render(props.content || ''))
</script>

<style scoped lang="scss">
.markdown-body {
  line-height: 1.8;
  word-break: break-word;

  :deep(h1), :deep(h2), :deep(h3), :deep(h4) {
    margin-top: 1.5em;
    margin-bottom: 0.5em;
  }

  :deep(h1) { font-size: 1.6rem; }
  :deep(h2) { font-size: 1.4rem; border-bottom: 1px solid var(--el-border-color); padding-bottom: 0.3em; }
  :deep(h3) { font-size: 1.2rem; }

  :deep(p) { margin: 0.8em 0; }

  :deep(pre.hljs) {
    border-radius: $border-radius;
    padding: $spacing-md;
    overflow-x: auto;
  }

  :deep(code) {
    font-family: 'Fira Code', 'Source Code Pro', monospace;
    font-size: 0.9em;
  }

  :deep(blockquote) {
    border-left: 4px solid var(--app-primary-color);
    padding: 0.5em 1em;
    margin: 1em 0;
    background: var(--el-fill-color-light);
    border-radius: 0 $border-radius $border-radius 0;
  }

  :deep(img) { max-width: 100%; border-radius: $border-radius; }

  :deep(ul), :deep(ol) { padding-left: 2em; margin: 0.8em 0; }

  :deep(table) { width: 100%; border-collapse: collapse; }
  :deep(th), :deep(td) { border: 1px solid var(--el-border-color); padding: 8px 12px; }
  :deep(th) { background: var(--el-fill-color-light); }
}
</style>
