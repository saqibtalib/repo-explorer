export type SearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error'

export type DetailStatus = 'loading' | 'success' | 'error'

export interface RepoOwner {
  login: string
}

export interface Repo {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  open_issues_count: number
  updated_at: string
  owner: RepoOwner
}

export interface SearchResponse {
  total_count: number
  incomplete_results: boolean
  items: Repo[]
}

export interface Commit {
  sha: string
  html_url: string
  commit: {
    message: string
    author: {
      name: string
      date: string
    }
  }
}

export interface RateLimitInfo {
  limit: number
  remaining: number
  resetAt: Date | null
}

export interface ApiError {
  status: number
  message: string
  isRateLimit: boolean
}
