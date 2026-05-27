export function formatStars(n: number): string {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1)}M`
  }
  if (n >= 1000) {
    return `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k`
  }
  return String(n)
}

export function formatRelative(iso: string): string {
  const then = new Date(iso).getTime()
  const diffMs = Date.now() - then
  const min = 60 * 1000
  const hour = 60 * min
  const day = 24 * hour
  const month = 30 * day

  if (diffMs < hour) {
    return `${Math.max(1, Math.round(diffMs / min))} min ago`
  }
  if (diffMs < day) {
    return `${Math.round(diffMs / hour)} hr ago`
  }
  if (diffMs < month) {
    return `${Math.round(diffMs / day)} days ago`
  }
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  })
}
