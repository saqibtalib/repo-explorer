<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import RepoCard from '@/components/RepoCard.vue'
import SkeletonCard from '@/components/SkeletonCard.vue'
import { filterSampleRepos } from '@/data/mockRepos'
import type { Repo, SearchStatus } from '@/types/github'

const query = ref('')
const status = ref<SearchStatus>('idle')
const results = ref<Repo[]>([])

let pendingSearch: ReturnType<typeof setTimeout> | undefined

watch(query, (value) => {
  clearTimeout(pendingSearch)

  const term = value.trim()
  if (!term) {
    status.value = 'idle'
    results.value = []
    return
  }

  if (term.length < 2) {
    status.value = 'idle'
    results.value = []
    return
  }

  status.value = 'loading'
  results.value = []

  pendingSearch = setTimeout(() => {
    const matches = filterSampleRepos(term)
    results.value = matches
    status.value = matches.length > 0 ? 'success' : 'empty'
  }, 350)
})

onUnmounted(() => {
  clearTimeout(pendingSearch)
})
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
        autofocus
        autocomplete="off"
        name="github-repo-search"
        class="search-view__input"
      />
    </div>

    <p v-if="status === 'success'" class="search-view__meta">
      Showing {{ results.length }} repositories
    </p>

    <p v-if="status === 'idle'" class="search-view__message">
      Start typing to search GitHub repositories.
    </p>

    <div v-else-if="status === 'empty'" class="search-view__message">
      <p>No repositories matched <strong>{{ query }}</strong>.</p>
      <p class="search-view__hint">Try a broader query.</p>
    </div>

    <v-alert
      v-else-if="status === 'error'"
      type="error"
      variant="tonal"
      class="search-view__alert"
    >
      Something went wrong. Try again.
    </v-alert>

    <div v-else-if="status === 'loading'" class="search-view__list">
      <SkeletonCard v-for="n in 4" :key="n" />
    </div>

    <div v-else-if="status === 'success'" class="search-view__list">
      <RepoCard v-for="repo in results" :key="repo.id" :repo="repo" />
    </div>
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
    margin-top: 16px;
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
  }
}
</style>
