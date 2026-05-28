<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRateLimitStore } from '@/stores/rateLimit'

const store = useRateLimitStore()
const { info } = storeToRefs(store)

const hasQuota = computed(() => info.value !== null)

const level = computed<'ok' | 'warn' | 'crit' | 'unknown'>(() => {
  if (!info.value) return 'unknown'
  const left = info.value.remaining / info.value.limit
  if (left < 0.1) return 'crit'
  if (left < 0.3) return 'warn'
  return 'ok'
})

const dotColor = computed(() => {
  switch (level.value) {
    case 'ok':
      return '#2da44e'
    case 'warn':
      return '#bf8700'
    case 'crit':
      return '#cf222e'
    default:
      return '#888'
  }
})
</script>

<template>
  <div v-if="hasQuota" class="rate-pill">
    <span class="rate-pill__dot" :style="{ background: dotColor }" />
    <span>{{ info!.remaining }} / {{ info!.limit }} requests remaining</span>
  </div>
  <div v-else class="rate-pill rate-pill--idle">
    <span class="rate-pill__dot" :style="{ background: dotColor }" />
    <span>GitHub API</span>
  </div>
</template>

<style scoped lang="scss">
.rate-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  border: 1px solid #d0d7de;
  border-radius: 15px;
  font-size: 12px;
  color: #57606a;
  background: #f6f8fa;
  white-space: nowrap;
  flex-shrink: 0;
  max-width: min(100%, 220px);

  span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  @media (max-width: 479px) {
    font-size: 11px;
    padding: 4px 8px;
    max-width: 150px;
  }
}
</style>
