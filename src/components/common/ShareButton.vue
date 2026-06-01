<template>
  <el-dropdown trigger="click" @command="handleCommand">
    <el-button text size="small"><el-icon><Share /></el-icon>{{ $t('interaction.share') }}</el-button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="copy">{{ $t('interaction.copyLink') }}</el-dropdown-item>
        <el-dropdown-item command="twitter">{{ $t('interaction.shareToTwitter') }}</el-dropdown-item>
        <el-dropdown-item command="facebook">{{ $t('interaction.shareToFacebook') }}</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import { Share } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

function handleCommand(cmd: string) {
  const url = window.location.href
  const title = document.title
  if (cmd === 'copy') { navigator.clipboard.writeText(url).then(() => ElMessage.success('linkCopied')) }
  else if (cmd === 'twitter') { window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`) }
  else if (cmd === 'facebook') { window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`) }
}
</script>
