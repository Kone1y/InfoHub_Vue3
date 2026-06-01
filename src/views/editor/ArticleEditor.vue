<template>
  <div class="article-editor">
    <h1>{{ isEdit ? $t('content.editor.editArticle') : $t('content.editor.newArticle') }}</h1>
    <el-form :model="form" label-position="top">
      <el-form-item :label="$t('content.editor.title')">
        <el-input v-model="form.title" size="large" :placeholder="$t('content.editor.title')" />
      </el-form-item>
      <div class="editor-row">
        <div class="editor-main">
          <el-form-item :label="$t('content.editor.content')">
            <MarkdownEditor v-model="form.content" />
          </el-form-item>
        </div>
        <div class="editor-sidebar">
          <el-form-item :label="$t('content.editor.category')">
            <el-select v-model="form.categoryId" :placeholder="$t('content.editor.selectCategory')">
              <el-option v-for="c in contentStore.categories" :key="c.id" :label="c.name" :value="c.id" />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('content.editor.addTags')">
            <el-select v-model="form.tags" multiple filterable allow-create :placeholder="$t('content.editor.addTags')">
              <el-option v-for="t in contentStore.tags" :key="t.id" :label="t.name" :value="t.name" />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('content.editor.excerpt')">
            <el-input v-model="form.excerpt" type="textarea" :rows="3" />
          </el-form-item>
          <el-form-item :label="$t('content.editor.coverImage')">
            <ImageUpload v-model="form.cover" />
          </el-form-item>
          <div class="actions">
            <el-button @click="handleDraft" :loading="saving">{{ $t('content.editor.saveDraft') }}</el-button>
            <el-button type="primary" @click="handlePublish" :loading="saving">{{ $t('content.editor.publish') }}</el-button>
          </div>
        </div>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useContentStore } from '@/stores/content'
import { createArticle, updateArticle, getArticle } from '@/api/article'
import MarkdownEditor from '@/components/editor/MarkdownEditor.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const contentStore = useContentStore()
const saving = ref(false)
const isEdit = ref(false)
const articleId = ref('')
let autoSaveTimer: ReturnType<typeof setInterval> | null = null

const form = reactive({
  title: '',
  content: '',
  excerpt: '',
  cover: '',
  categoryId: '',
  tags: [] as string[],
})

function saveDraft() {
  localStorage.setItem('article-draft', JSON.stringify(form))
}

function loadDraft() {
  const draft = localStorage.getItem('article-draft')
  if (draft) Object.assign(form, JSON.parse(draft))
}

async function handleDraft() {
  saving.value = true
  try {
    if (isEdit.value) {
      await updateArticle(articleId.value, { ...form, status: 'draft' })
    } else {
      await createArticle({ ...form, status: 'draft' })
    }
    localStorage.removeItem('article-draft')
    ElMessage.success(t('common.success'))
  } catch { ElMessage.error(t('common.error')) }
  finally { saving.value = false }
}

async function handlePublish() {
  saving.value = true
  try {
    if (isEdit.value) {
      await updateArticle(articleId.value, { ...form, status: 'published' })
    } else {
      const res = await createArticle({ ...form, status: 'published' })
      localStorage.removeItem('article-draft')
      router.push(`/article/${res.data.data.id}`)
      return
    }
    ElMessage.success(t('common.success'))
    router.push('/')
  } catch { ElMessage.error(t('common.error')) }
  finally { saving.value = false }
}

onMounted(async () => {
  await contentStore.fetchCategories()
  await contentStore.fetchTags()
  if (route.params.id) {
    isEdit.value = true
    articleId.value = route.params.id as string
    const res = await getArticle(articleId.value)
    const a = res.data.data
    form.title = a.title
    form.content = a.content
    form.excerpt = a.excerpt
    form.cover = a.cover
    form.categoryId = a.categoryId
    form.tags = a.tags.map((tag) => tag.name)
  } else {
    loadDraft()
  }
  autoSaveTimer = setInterval(saveDraft, 30000)
})

onBeforeUnmount(() => {
  if (autoSaveTimer) clearInterval(autoSaveTimer)
})
</script>

<style scoped lang="scss">
.article-editor { max-width: 1200px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
.editor-row { display: flex; gap: $spacing-lg; }
.editor-main { flex: 1; }
.editor-sidebar { width: 280px; flex-shrink: 0; }
.actions { display: flex; gap: $spacing-sm; margin-top: $spacing-lg; }
@media (max-width: $breakpoint-md) {
  .editor-row { flex-direction: column; }
  .editor-sidebar { width: 100%; }
}
</style>
