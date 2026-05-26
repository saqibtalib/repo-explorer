<template>
  <v-card class="skeleton-card" variant="outlined">
    <div class="skeleton-card__head">
      <v-skeleton-loader type="text" class="skeleton-card__title" />
      <!-- <v-skeleton-loader type="avatar" class="skeleton-card__arrow" /> -->
    </div>

    <div class="skeleton-card__desc">
      <v-skeleton-loader type="text" class="skeleton-card__line" />
      <v-skeleton-loader type="text" class="skeleton-card__line skeleton-card__line--short" />
    </div>

    <div class="skeleton-card__meta">
      <v-skeleton-loader type="chip" class="skeleton-card__chip" />
      <v-skeleton-loader type="chip" class="skeleton-card__chip skeleton-card__chip--sm" />
      <v-skeleton-loader type="chip" class="skeleton-card__chip skeleton-card__chip--sm" />
      <v-skeleton-loader type="chip" class="skeleton-card__chip skeleton-card__chip--updated" />
    </div>
  </v-card>
</template>

<style scoped lang="scss">
.skeleton-card {
  padding: 16px 18px;

  &__head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
  }

  &__title {
    flex: 1;
    max-width: 42%;

    :deep(.v-skeleton-loader) {
      margin: 0;
      padding: 0;
      background: transparent;
    }

    :deep(.v-skeleton-loader__text) {
      height: 15px;
      margin: 0;
    }
  }

  &__arrow {
    :deep(.v-skeleton-loader) {
      margin: 0;
      padding: 0;
      background: transparent;
    }

    :deep(.v-skeleton-loader__avatar) {
      width: 16px;
      height: 16px;
      margin: 0;
    }
  }

  &__desc {
    margin: 0 0 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__line {
    :deep(.v-skeleton-loader) {
      margin: 0;
      padding: 0;
      background: transparent;
    }

    :deep(.v-skeleton-loader__text) {
      height: 13px;
      margin: 0;
      max-width: 100%;
    }

    &--short {
      max-width: 72%;
    }
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    min-height: 20px;
  }

  &__chip {
    :deep(.v-skeleton-loader) {
      margin: 0;
      padding: 0;
      background: transparent;
    }

    :deep(.v-skeleton-loader__chip) {
      height: 18px;
      width: 72px;
      margin: 0;
      border-radius: 999px;
    }

    &--sm :deep(.v-skeleton-loader__chip) {
      width: 48px;
    }

    &--updated {
      margin-left: auto;

      :deep(.v-skeleton-loader__chip) {
        width: 96px;
      }
    }
  }

  @media (max-width: 599px) {
    padding: 14px 16px;

    &__chip--updated {
      margin-left: 0;
      flex-basis: 100%;
    }
  }
}
</style>
