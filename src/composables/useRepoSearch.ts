import { computed, ref, watch } from 'vue'
import type { ApiError, Repo, SearchStatus } from '@/types/github'
import { searchRepos } from '@/services/github'
import { useDebouncedRef } from './useDebouncedRef'

export function useRepoSearch() {
  const query = ref('')
  const debouncedQuery = useDebouncedRef(query, 350)

  const repos = ref<Repo[]>([])
  const totalCount = ref(0)
  const page = ref(1)
  const status = ref<SearchStatus>('idle')
  const error = ref<ApiError | null>(null)

  let inflight: AbortController | null = null
  function normalize(value: unknown): string {
    return typeof value === 'string' ? value : ''
  }

  function resetState(): void {
    inflight?.abort()
    repos.value = []
    totalCount.value = 0
    page.value = 1
    status.value = 'idle'
    error.value = null
  }

  async function run(reset: boolean): Promise<void> {
    const q = normalize(debouncedQuery.value).trim()
    if (!q) {
      resetState()
      return
    }

    inflight?.abort()
    inflight = new AbortController()

    status.value = 'loading'
    error.value = null

    try {
      const data = await searchRepos(q, reset ? 1 : page.value, inflight.signal)
      repos.value = reset ? data.items : [...repos.value, ...data.items]
      totalCount.value = data.total_count
      status.value = data.items.length === 0 && reset ? 'empty' : 'success'
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      error.value = err as ApiError
      status.value = 'error'
    }
  }

  watch(debouncedQuery, () => {
    page.value = 1
    void run(true)
  })

  watch(query, (next) => {
    if (!normalize(next).trim()) resetState()
  })

  function loadMore(): void {
    if (status.value !== 'success') return
    page.value += 1
    void run(false)
  }

  const hasMore = computed(() => totalCount.value > 0 && repos.value.length < totalCount.value)

  return {
    query,
    repos,
    totalCount,
    status,
    error,
    hasMore,
    loadMore,
  }
}
