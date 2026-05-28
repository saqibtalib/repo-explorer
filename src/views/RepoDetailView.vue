<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { formatRelative, formatStars } from '@/composables/useFormat'
import { getCommits, getRepo } from '@/services/github'
import { useRateLimitStore } from '@/stores/rateLimit'
import type { ApiError, Commit, DetailStatus, Repo } from '@/types/github'

const route = useRoute()
const router = useRouter()

const repo = ref<Repo | null>(null)
const recentCommits = ref<Commit[]>([])
const status = ref<DetailStatus>('loading')
const error = ref<ApiError | null>(null)
const { info } = storeToRefs(useRateLimitStore())
const now = ref(Date.now())
const timer = window.setInterval(() => {
  now.value = Date.now()
}, 1000)

onUnmounted(() => {
  window.clearInterval(timer)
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

async function load(): Promise<void> {
  const owner = route.params.owner as string
  const name = route.params.name as string

  status.value = 'loading'
  error.value = null
  repo.value = null
  recentCommits.value = []

  try {
    const [repoData, commitsData] = await Promise.all([
      getRepo(owner, name),
      getCommits(owner, name).catch(() => [] as Commit[]),
    ])
    repo.value = repoData
    recentCommits.value = commitsData
    status.value = 'success'
  } catch (err) {
    error.value = err as ApiError
    status.value = 'error'
  }
}

onMounted(load)

watch(
  () => [route.params.owner, route.params.name],
  () => {
    void load()
  },
)

function goBack(): void {
  void router.push({ name: 'search' })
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

    <v-alert
      v-else-if="status === 'error' && error"
      :type="error.isRateLimit ? 'warning' : 'error'"
      variant="tonal"
    >
      {{ error.message }}
      <div v-if="rateLimitCountdown" class="detail-view__countdown">
        Resets in {{ rateLimitCountdown }}
      </div>
    </v-alert>

    <template v-else-if="repo">
      <v-card variant="outlined" class="detail-view__head">
        <a
          :href="repo.html_url"
          target="_blank"
          rel="noopener noreferrer"
          class="detail-view__title-row detail-view__title-link"
        >
          <span class="detail-view__owner">{{ repo.owner.login }} /</span>
          <span class="detail-view__name">{{ repo.name }}</span>
          <v-icon size="14">mdi-open-in-new</v-icon>
        </a>
        <p v-if="repo.description" class="detail-view__desc">{{ repo.description }}</p>
        <p v-else class="detail-view__desc detail-view__desc--muted">No description</p>

        <div class="metric-grid">
          <div class="metric">
            <span class="metric__label">Stars</span>
            <span class="metric__value">{{ formatStars(repo.stargazers_count) }}</span>
          </div>
          <div class="metric">
            <span class="metric__label">Forks</span>
            <span class="metric__value">{{ formatStars(repo.forks_count) }}</span>
          </div>
          <div class="metric">
            <span class="metric__label">Open issues</span>
            <span class="metric__value">{{ formatStars(repo.open_issues_count) }}</span>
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
              <span> · {{ formatRelative(item.commit.author.date) }}</span>
              <a
                :href="item.html_url"
                target="_blank"
                rel="noopener noreferrer"
                class="commit__sha"
                title="Open commit on GitHub"
              >
                {{ item.sha.slice(0, 7) }}
                <v-icon size="12">mdi-open-in-new</v-icon>
              </a>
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

  &__countdown {
    margin-top: 6px;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.65);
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

  &__title-link {
    color: inherit;
    text-decoration: none;
    width: fit-content;

    &:hover .detail-view__name {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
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
  padding: 10px;
  border-radius: 5px;
  background: #f5f5f5;
  box-shadow: 0px 3px 15px -8px rgba(0, 0, 0, 0.5);
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }

  &__msg {
    font-size: 14px;
    margin-bottom: 4px;
  }

  &__meta {
    font-size: 12px;
    color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;

    .commit__sha {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-family: ui-monospace, monospace;
      text-decoration: none;
      color: #0969da;
      border-radius: 4px;
      padding: 0 2px;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>
