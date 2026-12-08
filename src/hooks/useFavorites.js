import { useCallback, useEffect, useMemo, useState } from 'react'

const FAVORITES_KEY = 'pawmatch:favourite-breed-ids:v1'

function readFavoriteIds() {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const savedIds = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) ?? '[]')
    return Array.isArray(savedIds) ? savedIds.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState(readFavoriteIds)
  const favoriteIdSet = useMemo(() => new Set(favoriteIds), [favoriteIds])

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds))
    } catch {
      // Favourites remain usable for the current visit if storage is unavailable.
    }
  }, [favoriteIds])

  const toggleFavorite = useCallback((breedId) => {
    setFavoriteIds((currentIds) => (
      currentIds.includes(breedId)
        ? currentIds.filter((id) => id !== breedId)
        : [...currentIds, breedId]
    ))
  }, [])

  return { favoriteIds, favoriteIdSet, toggleFavorite }
}
