<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Commit, DetailStatus, Repo } from '@/types/github'

const route = useRoute()
const router = useRouter()

const status = ref<DetailStatus>('success')

const owner = computed(() => route.params.owner as string)
const repoName = computed(() => route.params.name as string)

const repo = computed<Repo>(() => ({
  id: 1,
  name: repoName.value,
  full_name: `${owner.value}/${repoName.value}`,
  html_url: `https://github.com/${owner.value}/${repoName.value}`,
  description: 'Example repository used while building the detail page.',
  language: 'TypeScript',
  stargazers_count: 12800,
  forks_count: 890,
  open_issues_count: 42,
  updated_at: new Date().toISOString(),
  owner: { login: owner.value },
}))

const recentCommits = computed<Commit[]>(() => [
  {
    sha: 'abc1234def5678',
    commit: {
      message: 'Update search debounce',
      author: { name: 'Saqib Talib', date: new Date().toISOString() },
    },
  },
  {
    sha: 'fed9876cba5432',
    commit: {
      message: 'Tweak card spacing on mobile',
      author: { name: 'Saqib Talib', date: new Date().toISOString() },
    },
  },
])

function compactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}

function goBack(): void {
  if (window.history.length > 1) router.back()
  else void router.push({ name: 'search' })
}
</script>

<template>
  <div class="detail-view">
    <button type="button" class="detail-view__back" @click="goBack">
      <v-icon size="16">mdi-arrow-left</v-icon>
      Back to search
    </button>

    <div v-if="status === 'loading'" class="detail-view__loading">
      <v-progress-circular indeterminate size="32" width="2" color="grey" />
    </div>

    <v-alert v-else-if="status === 'error'" type="error" variant="tonal">
      Repository not found.
    </v-alert>

    <template v-else>
      <v-card variant="outlined" class="detail-view__head">
        <div class="detail-view__title-row">
          <span class="detail-view__owner">{{ repo.owner.login }} /</span>
          <span class="detail-view__name">{{ repo.name }}</span>
        </div>
        <p v-if="repo.description" class="detail-view__desc">{{ repo.description }}</p>
        <p v-else class="detail-view__desc detail-view__desc--muted">No description</p>

        <div class="metric-grid">
          <div class="metric">
            <span class="metric__label">Stars</span>
            <span class="metric__value">{{ compactNumber(repo.stargazers_count) }}</span>
          </div>
          <div class="metric">
            <span class="metric__label">Forks</span>
            <span class="metric__value">{{ compactNumber(repo.forks_count) }}</span>
          </div>
          <div class="metric">
            <span class="metric__label">Open issues</span>
            <span class="metric__value">{{ compactNumber(repo.open_issues_count) }}</span>
          </div>
          <div class="metric">
            <span class="metric__label">Language</span>
            <span class="metric__value metric__value--sm">{{ repo.language ?? '—' }}</span>
          </div>
        </div>

        <a
          :href="repo.html_url"
          target="_blank"
          rel="noopener noreferrer"
          class="detail-view__link"
        >
          View on GitHub
          <v-icon size="14">mdi-open-in-new</v-icon>
        </a>
      </v-card>

      <v-card variant="outlined" class="detail-view__commits">
        <div class="detail-view__section-title">
          <v-icon size="16">mdi-source-commit</v-icon>
          <span>Recent commits</span>
        </div>

        <div v-if="recentCommits.length === 0" class="detail-view__empty-commits">
          No recent commits available.
        </div>

        <ul v-else class="commit-list">
          <li v-for="item in recentCommits" :key="item.sha" class="commit">
            <div class="commit__msg">{{ item.commit.message.split('\n')[0] }}</div>
            <div class="commit__meta">
              <span>{{ item.commit.author.name }}</span>
              <code> · {{ item.sha.slice(0, 7) }}</code>
            </div>
          </li>
        </ul>
      </v-card>
    </template>
  </div>
</template>

<style scoped lang="scss">
.detail-view {
  &__back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: none;
    border: none;
    font-size: 13px;
    color: rgba(0, 0, 0, 0.6);
    cursor: pointer;
    margin-bottom: 18px;
    padding: 0;

    &:hover {
      color: rgba(0, 0, 0, 0.9);
    }
  }

  &__loading {
    display: flex;
    justify-content: center;
    padding: 48px;
  }

  &__head {
    padding: 20px;
    margin-bottom: 12px;
  }

  &__title-row {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 6px;
  }

  &__owner {
    color: rgba(0, 0, 0, 0.55);
    font-size: 14px;
  }

  &__name {
    font-size: 22px;
    font-weight: 500;
    word-break: break-word;
  }

  @media (max-width: 599px) {
    &__head,
    &__commits {
      padding-left: 16px;
      padding-right: 16px;
    }

    &__name {
      font-size: 20px;
    }
  }

  &__desc {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.7);
    line-height: 1.55;
    margin: 0 0 18px;

    &--muted {
      color: rgba(0, 0, 0, 0.4);
      font-style: italic;
    }
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    color: #0969da;
    text-decoration: none;
    margin-top: 14px;

    &:hover {
      text-decoration: underline;
    }
  }

  &__commits {
    padding: 16px 20px;
    max-height: 50vh;
    overflow-y: auto;
  }

  &__section-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 500;
    margin-bottom: 12px;
  }

  &__empty-commits {
    font-size: 13px;
    color: rgba(0, 0, 0, 0.5);
  }
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px 24px;

  @media (min-width: 600px) {
    grid-template-columns: repeat(4, 1fr);
  }
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: #f5f5f5;
  border-radius: 5px;
  padding: 10px;
  box-shadow: 0px 3px 15px -8px rgba(0, 0, 0, 0.5);
  &__label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: rgba(0, 0, 0, 0.45);
  }

  &__value {
    font-size: 18px;
    font-weight: 500;

    &--sm {
      font-size: 14px;
    }
  }
}

.commit-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.commit {
  padding: 10px 0;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  background: #f5f5f5;
  border-radius: 5px;
  padding: 10px;
  box-shadow: 0px 3px 15px -8px rgba(0, 0, 0, 0.5);
  margin-bottom: 12px;

  &:first-child {
    border-top: none;
    // padding-top: 0;
  }

  &__msg {
    font-size: 14px;
    margin-bottom: 4px;
  }

  &__meta {
    font-size: 12px;
    color: rgba(0, 0, 0, 0.5);

    code {
      font-family: ui-monospace, monospace;
    }
  }
}
</style>
