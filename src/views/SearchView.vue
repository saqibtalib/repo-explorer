<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { useRepoSearch } from '@/composables/useRepoSearch'
import { useRateLimitStore } from '@/stores/rateLimit'
import RepoCard from '@/components/RepoCard.vue'
import SkeletonCard from '@/components/SkeletonCard.vue'

const route = useRoute()
const router = useRouter()
const { query, repos, totalCount, status, error, hasMore, loadMore } = useRepoSearch()
const quickSuggestions = ['vue', 'react', 'vite']
const { info } = storeToRefs(useRateLimitStore())
const now = ref(Date.now())
const showScrollTop = ref(false)
const timer = window.setInterval(() => {
  now.value = Date.now()
}, 1000)

function updateScrollState(): void {
  showScrollTop.value = window.scrollY > 400
}

onUnmounted(() => {
  window.clearInterval(timer)
  window.removeEventListener('scroll', updateScrollState)
})

const rateLimitCountdown = computed(() => {
  if (!error.value?.isRateLimit || !info.value?.resetAt) return null
  const totalSeconds = Math.max(
    0,
    Math.ceil((info.value.resetAt.getTime() - now.value) / 1000),
  )
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
})

const isLoadingMore = computed(
  () => status.value === 'loading' && repos.value.length > 0,
)
const canLoadMore = computed(
  () =>
    hasMore.value && status.value !== 'error' && status.value !== 'idle',
)

onMounted(() => {
  const q = route.query.q
  if (typeof q === 'string') query.value = q
  updateScrollState()
  window.addEventListener('scroll', updateScrollState, { passive: true })
})

watch(query, (next) => {
  const value = typeof next === 'string' ? next : ''
  void router.replace({ query: { ...route.query, q: value || undefined } })
})

function applySuggestion(value: string): void {
  query.value = value
}

function clearSearch(): void {
  query.value = ''
}

function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="search-view">
    <div class="search-view__hero">
      <div class="search-view__logo" aria-hidden="true">
        <v-icon size="48" color="#1f2328">mdi-github</v-icon>
      </div>

      <v-text-field
        v-model="query"
        placeholder="Search GitHub repositories"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="comfortable"
        hide-details
        clearable
        @click:clear="clearSearch"
        autofocus
        autocomplete="off"
        name="github-repo-search"
        class="search-view__input"
      />
    </div>

    <p v-if="status === 'success'" class="search-view__meta">
      Showing {{ repos.length }} of {{ totalCount.toLocaleString() }} repositories
    </p>

    <p v-if="status === 'idle'" class="search-view__message">
      Start typing to search GitHub repositories.
    </p>
    <div v-if="status === 'idle'" class="search-view__suggestions">
      <v-chip
        v-for="value in quickSuggestions"
        :key="value"
        size="small"
        variant="tonal"
        class="search-view__chip"
        @click="applySuggestion(value)"
      >
        {{ value }}
      </v-chip>
    </div>

    <div v-else-if="status === 'empty'" class="search-view__message">
      <p>No repositories matched <strong>{{ query }}</strong>.</p>
      <p class="search-view__hint">Try a broader query.</p>
    </div>
    <div v-if="status === 'empty'" class="search-view__suggestions">
      <v-chip
        v-for="value in quickSuggestions"
        :key="value"
        size="small"
        variant="tonal"
        class="search-view__chip"
        @click="applySuggestion(value)"
      >
        Try {{ value }}
      </v-chip>
    </div>

    <v-alert
      v-else-if="status === 'error' && error"
      :type="error.isRateLimit ? 'warning' : 'error'"
      variant="tonal"
      class="search-view__alert"
    >
      {{ error.message }}
      <div v-if="rateLimitCountdown" class="search-view__countdown">
        Resets in {{ rateLimitCountdown }}
      </div>
    </v-alert>

    <div
      v-else-if="status === 'loading' && repos.length === 0"
      class="search-view__list"
    >
      <SkeletonCard v-for="n in 4" :key="n" />
    </div>

    <div v-else-if="repos.length" class="search-view__list">
      <RepoCard v-for="repo in repos" :key="repo.id" :repo="repo" />

      <div v-if="canLoadMore" class="search-view__more">
        <v-btn
          variant="text"
          :loading="isLoadingMore"
          :disabled="isLoadingMore"
          @click="loadMore"
        >
          Load more results
        </v-btn>
        <p v-if="isLoadingMore" class="search-view__more-note">Loading more...</p>
      </div>
    </div>

    <v-btn
      v-if="showScrollTop"
      icon="mdi-arrow-up"
      size="small"
      color="black"
      class="search-view__scroll-top"
      aria-label="Scroll to top"
      @click="scrollToTop"
    />
  </div>
</template>

<style scoped lang="scss">
.search-view {
  &__hero {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
    margin-bottom: 16px;
    width: 100%;
  }

  &__logo {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 96px;
    height: 96px;
    margin: 0 auto;
    border: 1px solid #d0d7de;
    border-radius: 50%;
    background: #f6f8fa;
  }

  &__input {
    width: 100%;
    max-width: 560px;
    margin: 0 auto;

    :deep(.v-field) {
      border-radius: 10px;
      background: #ffffff;
    }

    :deep(.v-field__outline) {
      --v-field-border-opacity: 1;
      color: #d0d7de;
    }

    :deep(.v-field--focused .v-field__outline) {
      color: #494e54;
    }

    :deep(.v-field__overlay) {
      background: transparent;
    }

    :deep(.v-field--focused) {
      background: #ffffff;
    }

    :deep(.v-field__input) {
      color: #1f2328;
    }

    :deep(input::placeholder) {
      color: #656d76;
      opacity: 1;
    }

    :deep(input:-webkit-autofill),
    :deep(input:-webkit-autofill:hover),
    :deep(input:-webkit-autofill:focus) {
      -webkit-box-shadow: 0 0 0 1000px #ffffff inset;
      -webkit-text-fill-color: #1f2328;
      caret-color: #1f2328;
      transition: background-color 99999s ease-in-out 0s;
    }
  }

  &__meta {
    font-size: 12px;
    color: #656d76;
    margin: 0 0 14px;
    text-align: center;
  }

  &__message {
    text-align: center;
    margin: 0;
    padding: 8px 16px 0;
    color: #57606a;
    font-size: 14px;
    line-height: 1.5;

    p {
      margin: 0 0 8px;
    }

    strong {
      color: #1f2328;
    }
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__hint {
    font-size: 12px;
    color: #656d76;
  }

  &__alert {
    max-width: 560px;
    margin: 0 auto;
  }

  &__suggestions {
    display: flex;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 10px;
  }

  &__chip {
    text-transform: none;
  }

  &__more {
    text-align: center;
    margin-top: 12px;
  }

  &__more-note {
    margin: 8px 0 0;
    font-size: 12px;
    color: #656d76;
  }

  &__countdown {
    margin-top: 6px;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.65);
  }

  &__scroll-top {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 20;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
  }

  @media (max-width: 599px) {
    &__hero {
      gap: 16px;
    }

    &__logo {
      width: 80px;
      height: 80px;
    }

    &__message {
      padding-left: 0;
      padding-right: 0;
      font-size: 13px;
    }

    &__scroll-top {
      right: 14px;
      bottom: 14px;
    }
  }
}
</style>
