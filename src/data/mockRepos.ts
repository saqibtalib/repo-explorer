import type { Repo } from '@/types/github'

export const sampleRepos: Repo[] = [
  {
    id: 1,
    name: 'vue',
    full_name: 'vuejs/vue',
    html_url: 'https://github.com/vuejs/vue',
    description: 'The progressive JavaScript framework for building UI on the web.',
    language: 'TypeScript',
    stargazers_count: 210_000,
    forks_count: 37_000,
    open_issues_count: 512,
    updated_at: '2026-05-20T12:00:00Z',
    owner: { login: 'vuejs' },
  },
  {
    id: 2,
    name: 'react',
    full_name: 'facebook/react',
    html_url: 'https://github.com/facebook/react',
    description: 'The library for web and native user interfaces.',
    language: 'JavaScript',
    stargazers_count: 230_000,
    forks_count: 48_000,
    open_issues_count: 800,
    updated_at: '2026-05-22T08:30:00Z',
    owner: { login: 'facebook' },
  },
  {
    id: 3,
    name: 'vite',
    full_name: 'vitejs/vite',
    html_url: 'https://github.com/vitejs/vite',
    description: 'Next generation frontend tooling.',
    language: 'TypeScript',
    stargazers_count: 72_000,
    forks_count: 6_800,
    open_issues_count: 180,
    updated_at: '2026-05-24T16:45:00Z',
    owner: { login: 'vitejs' },
  },
  {
    id: 4,
    name: 'vuetify',
    full_name: 'vuetifyjs/vuetify',
    html_url: 'https://github.com/vuetifyjs/vuetify',
    description: 'Vue UI components for modern web apps.',
    language: 'TypeScript',
    stargazers_count: 40_000,
    forks_count: 7_200,
    open_issues_count: 420,
    updated_at: '2026-05-18T09:15:00Z',
    owner: { login: 'vuetifyjs' },
  },
]

export function filterSampleRepos(term: string): Repo[] {
  const q = term.trim().toLowerCase()
  if (q.length < 2) return []

  return sampleRepos.filter((repo) => {
    const hasStack = [
      repo.name,
      repo.full_name,
      repo.description ?? '',
      repo.language ?? '',
      repo.owner.login,
    ]
      .join(' ')
      .toLowerCase()

    return hasStack.includes(q)
  })
}
