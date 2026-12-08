import { getBreedImageUrl } from '../../utils/breedDetails.js'

function getTopReasons(match) {
  if (match.reasons.length > 0) {
    return match.reasons
  }

  return [...match.criteria]
    .sort((first, second) => second.percentage - first.percentage)
    .slice(0, 3)
}

function PhotoCredit({ image }) {
  const attribution = image?.attribution

  if (!attribution) {
    return null
  }

  return (
    <p className="photo-credit">
      Photo: {attribution.source_url ? (
        <a href={attribution.source_url} target="_blank" rel="noreferrer">
          {attribution.author ?? 'source'}
        </a>
      ) : (
        attribution.author ?? 'source'
      )}
      {attribution.license && <>, </>}
      {attribution.license_url ? (
        <a href={attribution.license_url} target="_blank" rel="noreferrer">
          {attribution.license}
        </a>
      ) : (
        attribution.license
      )}
    </p>
  )
}

function MatchCard({ match, rank, isFavorite, onToggleFavorite }) {
  const imageUrl = getBreedImageUrl(match.breed)
  const reasons = getTopReasons(match)
  const scoreStyle = { '--score-angle': `${match.score * 3.6}deg` }

  return (
    <article className={`match-card ${rank === 1 ? 'match-card-top' : ''}`}>
      <div className="match-image-wrap">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={match.breed.name}
            className="match-image"
            loading={rank === 1 ? 'eager' : 'lazy'}
          />
        ) : (
          <div className="match-image-fallback" aria-hidden="true">🐾</div>
        )}
        <span className="match-rank">#{rank} match</span>
      </div>

      <div className="match-card-content">
        <div className="match-card-heading">
          <div>
            <p className="eyebrow">Recommended breed</p>
            <h2>{match.breed.name}</h2>
          </div>
          <div className="match-card-controls">
            <button
              className={`favorite-button match-favorite-button ${isFavorite ? 'is-favorite' : ''}`}
              type="button"
              aria-pressed={isFavorite}
              aria-label={isFavorite ? `Remove ${match.breed.name} from favourites` : `Add ${match.breed.name} to favourites`}
              onClick={() => onToggleFavorite(match.breed.id)}
            >
              <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
            </button>
            <div className="score-ring" style={scoreStyle} role="img" aria-label={`${match.score}% match score`}>
              <span>{match.score}<small>%</small></span>
            </div>
          </div>
        </div>

        <p className="match-description">
          {match.breed.description || 'A breed selected from your lifestyle preferences.'}
        </p>

        <section className="match-section" aria-labelledby={`reasons-${match.breed.id}`}>
          <h3 id={`reasons-${match.breed.id}`}>Why it fits</h3>
          <ul className="match-reasons">
            {reasons.map((reason) => (
              <li key={reason.key}>
                <span aria-hidden="true">✓</span>
                <div><strong>{reason.label}</strong><p>{reason.summary}</p></div>
              </li>
            ))}
          </ul>
        </section>

        {match.tradeoffs.length > 0 && (
          <section className="tradeoffs" aria-labelledby={`tradeoffs-${match.breed.id}`}>
            <h3 id={`tradeoffs-${match.breed.id}`}>Consider before choosing</h3>
            <ul>
              {match.tradeoffs.slice(0, 2).map((tradeoff) => (
                <li key={tradeoff.key}>{tradeoff.summary}</li>
              ))}
            </ul>
          </section>
        )}

        <details className="score-details">
          <summary>See score breakdown</summary>
          <ul>
            {match.criteria.map((criterion) => (
              <li key={criterion.key}>
                <div><span>{criterion.label}</span><strong>{criterion.percentage}%</strong></div>
                <span className="criterion-bar" aria-hidden="true">
                  <i style={{ width: `${criterion.percentage}%` }}></i>
                </span>
                <small>Weight: {criterion.weight}% · {criterion.summary}</small>
              </li>
            ))}
          </ul>
        </details>

        <PhotoCredit image={match.breed.primaryImage} />
      </div>
    </article>
  )
}

function RecommendationResults({
  matches,
  status,
  favoriteIdSet,
  onEdit,
  onRetry,
  onStartOver,
  onToggleFavorite,
}) {
  if (matches.length === 0) {
    const isLoading = status === 'loading'

    return (
      <section className="results-empty" aria-live="polite" aria-labelledby="results-empty-title">
        <p className="eyebrow">Your PawMatch results</p>
        <h1 id="results-empty-title">
          {isLoading ? 'Preparing your best matches…' : 'Breed data is needed to make your matches.'}
        </h1>
        <p>
          {isLoading
            ? 'We are comparing your preferences with published breed traits.'
            : 'Try loading the latest breed profiles, then we can calculate your recommendations.'}
        </p>
        <div className="profile-actions">
          {!isLoading && <button className="button button-primary" type="button" onClick={onRetry}>Try loading again <span aria-hidden="true">→</span></button>}
          <button className="back-button" type="button" onClick={onEdit}>Edit answers</button>
        </div>
      </section>
    )
  }

  return (
    <section className="results-shell" aria-labelledby="results-title">
      <div className="results-intro">
        <div>
          <p className="eyebrow">Your PawMatch results</p>
          <h1 id="results-title">Three breeds to get to know.</h1>
          <p>
            These recommendations come from your answers and published breed
            traits. Open a score breakdown to see exactly how each result was calculated.
          </p>
          <p className="results-disclaimer">PawMatch is a decision-support tool, not a substitute for meeting a dog, speaking with a breeder or shelter, and considering individual temperament.</p>
        </div>
        <div className="results-actions">
          <button className="button button-primary" type="button" onClick={onEdit}>
            Refine my answers <span aria-hidden="true">→</span>
          </button>
          <button className="back-button" type="button" onClick={onStartOver}>
            Start over
          </button>
        </div>
      </div>

      {status === 'stale' && (
        <p className="results-notice" role="status">
          You are viewing saved breed data while we wait to refresh it.
        </p>
      )}

      <div className="match-list">
        {matches.map((match, index) => (
          <MatchCard
            key={match.breed.id}
            match={match}
            rank={index + 1}
            isFavorite={favoriteIdSet.has(match.breed.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  )
}

export default RecommendationResults
