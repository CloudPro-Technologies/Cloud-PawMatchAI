import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readBreedCache, writeBreedCache } from './breedCache.js'

const CACHE_KEY = 'pawmatch:breed-cache:v1'
const SIX_HOURS_IN_MS = 1000 * 60 * 60 * 6
const breeds = [{ id: 'boston-terrier', name: 'Boston Terrier' }]

describe('breed cache', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    window.localStorage.clear()
  })

  it('stores breed data and reads it back as fresh', () => {
    writeBreedCache(breeds)

    expect(readBreedCache()).toEqual({
      breeds,
      isFresh: true,
    })
  })

  it('marks cached data as stale after six hours', () => {
    writeBreedCache(breeds)
    vi.setSystemTime(new Date(Date.now() + SIX_HOURS_IN_MS))

    expect(readBreedCache()).toEqual({
      breeds,
      isFresh: false,
    })
  })

  it('ignores invalid data in localStorage', () => {
    window.localStorage.setItem(CACHE_KEY, '{not valid json')

    expect(readBreedCache()).toBeNull()
  })
})
