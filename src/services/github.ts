import type {ApiError, Commit, RateLimitInfo, Repo, SearchResponse} from '@/types/github'

const API_ROOT = 'https://api.github.com'

let latestRateLimit: RateLimitInfo | null = null
const rateLimitListeners = new Set<(info: RateLimitInfo) => void>()

export function onRateLimitUpdate(fn: (info: RateLimitInfo) => void): () => void {
  rateLimitListeners.add(fn)
  return () => rateLimitListeners.delete(fn)
}

export function getRateLimit(): RateLimitInfo | null {
  return latestRateLimit
}

export function parseRateLimitFromHeaders(headers: Headers): RateLimitInfo | null {
  const limit = headers.get('x-ratelimit-limit')
  const remaining = headers.get('x-ratelimit-remaining')
  const reset = headers.get('x-ratelimit-reset')

  if (!limit || !remaining) return null

  return {
    limit: Number(limit),
    remaining: Number(remaining),
    resetAt: reset ? new Date(Number(reset) * 1000) : null,
  }
}

export function isRateLimitResponse(status: number, message?: string): boolean {
  return status === 403 && (message?.toLowerCase().includes('rate limit') ?? false)
}

function publishRateLimit(info: RateLimitInfo | null): void {
  if (!info) return
  latestRateLimit = info
  rateLimitListeners.forEach((fn) => fn(info))
}

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  }

  const token = import.meta.env.VITE_GITHUB_TOKEN
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_ROOT}${path}`, {
      signal,
      headers: buildHeaders(),
    })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw {
      status: 0,
      message: 'Network error. Check your connection and try again.',
      isRateLimit: false,
    } satisfies ApiError
  }

  publishRateLimit(parseRateLimitFromHeaders(response.headers))

  if (response.ok) {
    return (await response.json()) as T
  }

  const body = (await response.json().catch(() => ({}))) as { message?: string }
  const rateLimited = isRateLimitResponse(response.status, body.message)

  throw {
    status: response.status,
    message: rateLimited
      ? 'GitHub rate limit reached. Try again in a few minutes.'
      : body.message || `Request failed (${response.status})`,
    isRateLimit: rateLimited,
  } satisfies ApiError
}

export function searchRepos(query: string, page: number, signal?: AbortSignal): Promise<SearchResponse> {
  const params = new URLSearchParams({
    q: query,
    sort: 'stars',
    order: 'desc',
    per_page: '20',
    page: String(page),
  })

  return request<SearchResponse>(`/search/repositories?${params}`, signal)
}

export function getRepo(owner: string, repo: string, signal?: AbortSignal): Promise<Repo> {
  return request<Repo>(`/repos/${owner}/${repo}`, signal)
}

export function getCommits(owner: string, repo: string, signal?: AbortSignal): Promise<Commit[]> {
  return request<Commit[]>(`/repos/${owner}/${repo}/commits?per_page=5`, signal)
}
