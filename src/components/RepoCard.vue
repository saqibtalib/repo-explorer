<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { formatRelative, formatStars } from '@/composables/useFormat'
import type { Repo } from '@/types/github'

const props = defineProps<{
  repo: Repo
}>()

const router = useRouter()

const stars = computed(() => formatStars(props.repo.stargazers_count))
const forks = computed(() => formatStars(props.repo.forks_count))
const updatedLabel = computed(() => formatRelative(props.repo.updated_at))

function openRepo(): void {
  void router.push({
    name: 'repo',
    params: { owner: props.repo.owner.login, name: props.repo.name },
  })
}
</script>

<template>
  <v-card
    class="repo-card"
    variant="outlined"
    tabindex="0"
    :aria-label="`Open ${repo.full_name}`"
    @click="openRepo"
    @keydown.enter="openRepo"
  >
    <div class="repo-card__head">
      <div class="repo-card__title">
        <span class="repo-card__owner">{{ repo.owner.login }} /</span>
        <span class="repo-card__name">{{ repo.name }}</span>
      </div>
      <v-icon size="16" color="grey">mdi-arrow-top-right</v-icon>
    </div>

    <p v-if="repo.description" class="repo-card__desc">{{ repo.description }}</p>
    <p v-else class="repo-card__desc repo-card__desc--muted">No description</p>

    <div class="repo-card__meta">
      <span v-if="repo.language" class="meta-chip">
        <span class="meta-chip__dot" />
        {{ repo.language }}
      </span>
      <span class="meta-chip">
        <v-icon size="14">mdi-star-outline</v-icon>
        {{ stars }}
      </span>
      <span class="meta-chip">
        <v-icon size="14">mdi-source-fork</v-icon>
        {{ forks }}
      </span>
      <span class="meta-chip meta-chip--push">Updated {{ updatedLabel }}</span>
    </div>
  </v-card>
</template>

<style scoped lang="scss">
.repo-card {
  padding: 16px 18px;
  cursor: pointer;
  transition: border-color 0.15s ease;

  &:hover {
    border-color: rgba(0, 0, 0, 0.35);
  }

  &:focus-visible {
    outline: 2px solid #0969da;
    outline-offset: 2px;
  }

  &__head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 4px;
  }

  &__title {
    font-size: 15px;
    min-width: 0;
    word-break: break-word;
  }

  &__owner {
    color: rgba(0, 0, 0, 0.55);
    margin-right: 4px;
  }

  &__name {
    font-weight: 500;
  }

  &__desc {
    font-size: 13.5px;
    color: rgba(0, 0, 0, 0.7);
    line-height: 1.55;
    margin: 0 0 12px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;

    &--muted {
      color: rgba(0, 0, 0, 0.4);
      font-style: italic;
    }
  }

  &__meta {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.6);
  }
}

.meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #a371f7;
  }

  &--push {
    margin-left: auto;
  }
}

@media (max-width: 599px) {
  .repo-card {
    padding: 14px 16px;
  }

  .meta-chip--push {
    margin-left: 0;
    flex-basis: 100%;
  }
}
</style>
