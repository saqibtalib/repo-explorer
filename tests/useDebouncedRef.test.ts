import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { useDebouncedRef } from '@/composables/useDebouncedRef'

describe('useDebouncedRef', () => {
  it('starts with the source value', () => {
    const source = ref('hello')
    const debounced = useDebouncedRef(source, 100)
    expect(debounced.value).toBe('hello')
  })

  it('updates after the delay', async () => {
    vi.useFakeTimers()
    const source = ref('a')
    const debounced = useDebouncedRef(source, 200)

    source.value = 'b'
    await nextTick()
    expect(debounced.value).toBe('a')

    vi.advanceTimersByTime(200)
    expect(debounced.value).toBe('b')
    vi.useRealTimers()
  })

  it('keeps only the latest value during rapid edits', async () => {
    vi.useFakeTimers()
    const source = ref('a')
    const debounced = useDebouncedRef(source, 200)

    source.value = 'b'
    await nextTick()
    source.value = 'c'
    await nextTick()
    source.value = 'd'
    await nextTick()

    vi.advanceTimersByTime(200)
    expect(debounced.value).toBe('d')
    vi.useRealTimers()
  })
})
