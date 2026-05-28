<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome(): void {
  void router.push({ name: 'search' })
}
</script>

<template>
  <div class="not-found">
    <div class="not-found__code">404</div>
    <h1 class="not-found__title">Page not found</h1>
    <p class="not-found__text">
      The page you are looking for does not exist or may have been moved.
    </p>
    <v-btn color="black" variant="flat" @click="goHome">Back to search</v-btn>
  </div>
</template>

<style scoped lang="scss">
.not-found {
  min-height: 55vh;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 12px;
  padding: 24px;

  &__code {
    font-size: 56px;
    line-height: 1;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.7);
  }

  &__title {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
  }

  &__text {
    margin: 0 0 6px;
    color: rgba(0, 0, 0, 0.6);
    max-width: 500px;
  }
}
</style>
