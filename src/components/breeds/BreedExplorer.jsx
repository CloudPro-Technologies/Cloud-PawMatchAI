import { useMemo, useState } from 'react'
import { getBreedImageUrl, getBreedSize } from '../../utils/breedDetails.js'

const emptyFilters = {
  search: '',
  size: 'any',
  energy: 'any',
  grooming: 'any',
  family: 'any',
  apartment: 'any',
  favoritesOnly: false,
}

function matchesRating(value, selectedRating) {
  if (selectedRating === 'any') {
    return true
  }

  if (typeof value !== 'number') {
    return false
  }

  if (selectedRating === 'low') {
    return value <= 2
  }

  if (selectedRating === 'medium') {
    return value === 3
  }

  return value >= 4
}

function BreedCard({ breed, isFavorite, onToggleFavorite }) {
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

function BreedExplorer({ breeds, status, favoriteIdSet, onRetry, onToggleFavorite }) {
  const [filters, setFilters] = useState(emptyFilters)

  const filteredBreeds = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase()

    return breeds.filter((breed) => {
      const traits = breed.traits ?? {}
      const searchMatches = !searchTerm || breed.name.toLowerCase().includes(searchTerm)
      const sizeMatches = filters.size === 'any' || getBreedSize(breed) === filters.size
      const energyMatches = matchesRating(traits.energy, filters.energy)
      const groomingMatches = matchesRating(traits.grooming, filters.grooming)
      const familyMatches = filters.family === 'any' || (traits.good_with_children ?? 0) >= 4
      const apartmentMatches = filters.apartment === 'any' || (traits.apartment_friendly ?? 0) >= 4
      const favoriteMatches = !filters.favoritesOnly || favoriteIdSet.has(breed.id)

      return searchMatches && sizeMatches && energyMatches && groomingMatches
        && familyMatches && apartmentMatches && favoriteMatches
    })
  }, [breeds, favoriteIdSet, filters])

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => (
    key === 'favoritesOnly' ? value : value !== emptyFilters[key]
  ))

  function updateFilter(event) {
    const { name, value, checked, type } = event.target
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  if (breeds.length === 0) {
    return (
      <section className="explorer-empty" aria-live="polite" aria-labelledby="explorer-empty-title">
        <p className="eyebrow">Breed explorer</p>
        <h1 id="explorer-empty-title">
          {status === 'loading' ? 'Loading breed profiles…' : 'Breed profiles are unavailable right now.'}
        </h1>
        <p>Once breed data is available, you can search and compare every profile here.</p>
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
        <p className="eyebrow">Breed explorer</p>
        <h1 id="explorer-title">Find a breed worth getting to know.</h1>
        <p>Search every available breed, narrow by lifestyle traits, and save favourites for later comparison.</p>
      </div>

      <form className="breed-filters" onSubmit={(event) => event.preventDefault()}>
        <label className="search-control" htmlFor="breed-search">
          <span>Search breeds</span>
          <input
            id="breed-search"
            name="search"
            type="search"
            value={filters.search}
            onChange={updateFilter}
            placeholder="e.g. terrier, poodle, shepherd"
          />
        </label>
        <label>
          <span>Size</span>
          <select name="size" value={filters.size} onChange={updateFilter}>
            <option value="any">Any size</option>
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </label>
        <label>
          <span>Energy</span>
          <select name="energy" value={filters.energy} onChange={updateFilter}>
            <option value="any">Any energy</option>
            <option value="low">Low (1–2)</option>
            <option value="medium">Medium (3)</option>
            <option value="high">High (4–5)</option>
          </select>
        </label>
        <label>
          <span>Grooming</span>
          <select name="grooming" value={filters.grooming} onChange={updateFilter}>
            <option value="any">Any grooming</option>
            <option value="low">Low (1–2)</option>
            <option value="medium">Medium (3)</option>
            <option value="high">High (4–5)</option>
          </select>
        </label>
        <label>
          <span>Children</span>
          <select name="family" value={filters.family} onChange={updateFilter}>
            <option value="any">Any rating</option>
            <option value="friendly">Child-friendly (4–5)</option>
          </select>
        </label>
        <label>
          <span>Home</span>
          <select name="apartment" value={filters.apartment} onChange={updateFilter}>
            <option value="any">Any home</option>
            <option value="friendly">Apartment-friendly (4–5)</option>
          </select>
        </label>
        <label className="favorites-filter">
          <input
            name="favoritesOnly"
            type="checkbox"
            checked={filters.favoritesOnly}
            onChange={updateFilter}
          />
          <span>Favourites only</span>
        </label>
        {hasActiveFilters && (
          <button className="clear-filters" type="button" onClick={() => setFilters(emptyFilters)}>
            Clear filters
          </button>
        )}
      </form>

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
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="no-breeds" role="status">
          <h2>No breeds match those filters.</h2>
          <p>Try widening a filter or clearing your search.</p>
          <button className="back-button" type="button" onClick={() => setFilters(emptyFilters)}>
            Reset filters
          </button>
        </div>
      )}
    </section>
  )
}

export default BreedExplorer
