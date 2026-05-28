import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RateLimitInfo } from '@/types/github'
import { onRateLimitUpdate } from '@/services/github'

export const useRateLimitStore = defineStore('rateLimit', () => {
  const info = ref<RateLimitInfo | null>(null)

  onRateLimitUpdate((next) => {
    info.value = next
  })

  return { info }
})
