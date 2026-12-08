import { useMemo, useState } from 'react'
import { getBreedImageUrl, getBreedSize } from '../../utils/breedDetails.js'

function BreedCard({ breed, isFavorite, isCompared, comparisonFull, onToggleComparison, onToggleFavorite }) {
  const imageUrl = getBreedImageUrl(breed)
  const attribution = breed.primaryImage?.attribution
  const size = getBreedSize(breed)
  const traits = breed.traits ?? {}

  return (
    <article className="breed-card">
      <div className="breed-card-image-wrap">
        {imageUrl ? (
          <img className="breed-card-image" src={imageUrl} alt={breed.name} loading="lazy" />
        ) : (
          <div className="breed-card-image-fallback" aria-hidden="true">🐾</div>
        )}
        <button
          className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
          type="button"
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${breed.name} from favourites` : `Add ${breed.name} to favourites`}
          onClick={() => onToggleFavorite(breed.id)}
        >
          <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
        </button>
      </div>

      <div className="breed-card-content">
        <h2>{breed.name}</h2>
        <p>{breed.description || 'Breed profile from the Dog API.'}</p>
        <ul className="breed-traits" aria-label={`${breed.name} traits`}>
          {size && <li>{size}</li>}
          {typeof traits.energy === 'number' && <li>Energy {traits.energy}/5</li>}
          {typeof traits.grooming === 'number' && <li>Grooming {traits.grooming}/5</li>}
        </ul>
        <button className={`compare-button ${isCompared ? 'is-compared' : ''}`} type="button" aria-pressed={isCompared} disabled={!isCompared && comparisonFull} onClick={() => onToggleComparison(breed.id)}>
          {isCompared ? 'Remove from comparison' : 'Add to comparison'}
        </button>
        {attribution && (
          <p className="breed-photo-credit">
            Photo: {attribution.source_url ? (
              <a href={attribution.source_url} target="_blank" rel="noreferrer">
                {attribution.author ?? 'source'}
              </a>
            ) : (
              attribution.author ?? 'source'
            )}
            {attribution.license && <> · {attribution.license}</>}
          </p>
        )}
      </div>
    </article>
  )
}

function BreedExplorer({ breeds, status, favoriteIdSet, comparisonIds, onOpenComparison, onRetry, onToggleComparison, onToggleFavorite }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [favoritesOnly, setFavoritesOnly] = useState(false)

  const filteredBreeds = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    return breeds.filter((breed) => {
      const searchMatches = !normalizedSearch || breed.name.toLowerCase().includes(normalizedSearch)
      return searchMatches && (!favoritesOnly || favoriteIdSet.has(breed.id))
    })
  }, [breeds, favoriteIdSet, favoritesOnly, searchTerm])

  const hasActiveSearch = searchTerm.length > 0 || favoritesOnly
  const selectedBreeds = comparisonIds.map((id) => breeds.find((breed) => breed.id === id)).filter(Boolean)

  if (breeds.length === 0) {
    return (
      <section className="explorer-empty" aria-live="polite" aria-labelledby="explorer-empty-title">
        <p className="eyebrow">Breed library</p>
        <h1 id="explorer-empty-title">
          {status === 'loading' ? 'Loading breed profiles…' : 'Breed profiles are unavailable right now.'}
        </h1>
        <p>Once breed data is available, you can search and compare every breed profile here.</p>
        {status !== 'loading' && (
          <button className="button button-primary" type="button" onClick={onRetry}>
            Try loading again <span aria-hidden="true">→</span>
          </button>
        )}
      </section>
    )
  }

  return (
    <section className="explorer-shell" aria-labelledby="explorer-title">
      <div className="explorer-intro">
        <p className="eyebrow">Breed library</p>
        <h1 id="explorer-title">Research a breed you have in mind.</h1>
        <p>Search every available breed, save favourites, and compare the traits that matter to you.</p>
      </div>

      <form className="breed-library-toolbar" onSubmit={(event) => event.preventDefault()}>
        <label className="search-control" htmlFor="breed-search"><span>Search the library</span><input id="breed-search" type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search by breed name…" /></label>
        <button className={`favorites-toggle ${favoritesOnly ? 'is-active' : ''}`} type="button" aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly((isActive) => !isActive)}><span aria-hidden="true">{favoritesOnly ? '♥' : '♡'}</span> Favourites only</button>
        {hasActiveSearch && <button className="clear-filters" type="button" onClick={() => { setSearchTerm(''); setFavoritesOnly(false) }}>Clear</button>}
      </form>

      <div className="comparison-tray" aria-live="polite"><span>{comparisonIds.length}/3 selected for comparison</span><span>{selectedBreeds.map((breed) => breed.name).join(' · ') || 'Choose two breeds to begin'}</span><button className="button button-primary" type="button" disabled={comparisonIds.length < 2} onClick={onOpenComparison}>Compare selected <span aria-hidden="true">→</span></button></div>

      <p className="results-count" aria-live="polite">
        {filteredBreeds.length} {filteredBreeds.length === 1 ? 'breed' : 'breeds'} found
      </p>

      {filteredBreeds.length > 0 ? (
        <div className="breed-grid">
          {filteredBreeds.map((breed) => (
            <BreedCard
              key={breed.id}
              breed={breed}
              isFavorite={favoriteIdSet.has(breed.id)}
              isCompared={comparisonIds.includes(breed.id)}
              comparisonFull={comparisonIds.length >= 3}
              onToggleComparison={onToggleComparison}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="no-breeds" role="status">
          <h2>{favoritesOnly ? 'No favourites saved yet.' : 'No breeds match that search.'}</h2>
          <p>{favoritesOnly ? 'Use the heart button on a breed to save it here.' : 'Try a different breed name or clear your search.'}</p>
          <button className="back-button" type="button" onClick={() => { setSearchTerm(''); setFavoritesOnly(false) }}>
            {favoritesOnly ? 'Browse all breeds' : 'Clear search'}
          </button>
        </div>
      )}
    </section>
  )
}

export default BreedExplorer
