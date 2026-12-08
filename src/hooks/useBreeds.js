import { useCallback, useEffect, useState } from 'react'
import { fetchBreeds } from '../services/dogApi.js'
import { readBreedCache, writeBreedCache } from '../utils/breedCache.js'

function getInitialState() {
  const cachedBreeds = readBreedCache()

  return {
    breeds: cachedBreeds?.breeds ?? [],
    status: cachedBreeds?.isFresh ? 'success' : 'loading',
    source: cachedBreeds?.isFresh ? 'cache' : cachedBreeds ? 'stale-cache' : null,
    error: null,
  }
}

export function useBreeds() {
  const [breedState, setBreedState] = useState(getInitialState)
  const [requestNumber, setRequestNumber] = useState(0)

  const retry = useCallback(() => {
    setBreedState((currentState) => ({
      ...currentState,
      status: 'loading',
      error: null,
    }))
    setRequestNumber((currentRequest) => currentRequest + 1)
  }, [])

  useEffect(() => {
    const cachedBreeds = readBreedCache()

    if (cachedBreeds?.isFresh && requestNumber === 0) {
      return undefined
    }

    const controller = new AbortController()

    async function loadBreeds() {
      try {
        const breeds = await fetchBreeds({ signal: controller.signal })
        writeBreedCache(breeds)

        setBreedState({ breeds, status: 'success', source: 'network', error: null })
      } catch (error) {
        if (error.name === 'AbortError') {
          return
        }

        if (cachedBreeds?.breeds) {
          setBreedState({
            breeds: cachedBreeds.breeds,
            status: 'stale',
            source: 'stale-cache',
            error,
          })
          return
        }

        setBreedState({ breeds: [], status: 'error', source: null, error })
      }
    }

    loadBreeds()

    return () => controller.abort()
  }, [requestNumber])

  return {
    ...breedState,
    isLoading: breedState.status === 'loading',
    retry,
  }
}
