import { describe, expect, it } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import RepoCard from '@/components/RepoCard.vue'
import type { Repo } from '@/types/github'

const baseRepo: Repo = {
  id: 1,
  name: 'vue',
  full_name: 'vuejs/vue',
  html_url: 'https://github.com/vuejs/vue',
  description: 'The progressive JavaScript framework',
  language: 'TypeScript',
  stargazers_count: 220000,
  forks_count: 36000,
  open_issues_count: 500,
  updated_at: '2026-05-20T12:00:00Z',
  owner: { login: 'vuejs' },
}

describe('RepoCard', () => {
  it('renders owner login and repository name', () => {
    const wrapper = shallowMount(RepoCard, {
      props: { repo: baseRepo },
      global: {
        stubs: {
          'v-card': { template: '<article><slot /></article>' },
          'v-icon': { template: '<i><slot /></i>' },
          'v-chip': { template: '<span><slot /></span>' },
        },
      },
    })

    expect(wrapper.text()).toContain('vuejs /')
    expect(wrapper.text()).toContain('vue')
  })

  it('shows "No description" when repo description is null', () => {
    const repo = { ...baseRepo, description: null }
    const wrapper = shallowMount(RepoCard, {
      props: { repo },
      global: {
        stubs: {
          'v-card': { template: '<article><slot /></article>' },
          'v-icon': { template: '<i><slot /></i>' },
          'v-chip': { template: '<span><slot /></span>' },
        },
      },
    })

    expect(wrapper.text()).toContain('No description')
  })

  it('hides language when repo language is null', () => {
    const repo = { ...baseRepo, language: null }
    const wrapper = shallowMount(RepoCard, {
      props: { repo },
      global: {
        stubs: {
          'v-card': { template: '<article><slot /></article>' },
          'v-icon': { template: '<i><slot /></i>' },
          'v-chip': { template: '<span><slot /></span>' },
        },
      },
    })

    expect(wrapper.text()).not.toContain('TypeScript')
    expect(wrapper.find('.meta-chip__dot').exists()).toBe(false)
  })
})
