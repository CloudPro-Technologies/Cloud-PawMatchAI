const CACHE_KEY = 'pawmatch:breed-cache:v1'
const CACHE_DURATION_MS = 1000 * 60 * 60 * 6

export function readBreedCache() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const cachedValue = window.localStorage.getItem(CACHE_KEY)

    if (!cachedValue) {
      return null
    }

    const cachedData = JSON.parse(cachedValue)

    if (!Array.isArray(cachedData.breeds) || typeof cachedData.savedAt !== 'number') {
      return null
    }

    return {
      breeds: cachedData.breeds,
      isFresh: Date.now() - cachedData.savedAt < CACHE_DURATION_MS,
    }
  } catch {
    return null
  }
}

export function writeBreedCache(breeds) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ breeds, savedAt: Date.now() }),
    )
  } catch {
    // PawMatch still works when storage is unavailable or full.
  }
}
