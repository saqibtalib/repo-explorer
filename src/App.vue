<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import RateLimitPill from '@/components/RateLimitPill.vue'
</script>

<template>
  <v-app>
    <header class="app-header">
      <div class="app-header__inner">
        <RouterLink to="/" class="app-header__brand">Repo Explorer</RouterLink>
        <RateLimitPill />
      </div>
    </header>

    <v-main>
      <div class="app-main">
        <RouterView />
      </div>
    </v-main>
  </v-app>
</template>

<style lang="scss">
body {
  background: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1f2328;
}

.v-application {
  background: #ffffff;
}

.app-header {
  background: #fff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 10;

  &__inner {
    max-width: 880px;
    margin: 0 auto;
    padding: 12px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  &__brand {
    font-size: 15px;
    font-weight: 500;
    color: #1f2328;
    text-decoration: none;
    min-width: 0;
    flex-shrink: 1;

    &:hover {
      color: #0969da;
    }
  }

  @media (max-width: 599px) {
    &__inner {
      padding: 10px 16px;
    }

    &__brand {
      font-size: 14px;
    }
  }
}

.app-main {
  max-width: 880px;
  margin: 0 auto;
  padding: 24px 20px 48px;
  min-width: 0;

  @media (max-width: 599px) {
    padding: 20px 16px 40px;
  }
}
</style>
