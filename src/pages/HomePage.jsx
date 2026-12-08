import { useMemo, useState } from 'react'
import BreedExplorer from '../components/breeds/BreedExplorer.jsx'
import ComparisonView from '../components/comparison/ComparisonView.jsx'
import LifestyleQuiz from '../components/quiz/LifestyleQuiz.jsx'
import RecommendationResults from '../components/results/RecommendationResults.jsx'
import { useBreeds } from '../hooks/useBreeds.js'
import { useFavorites } from '../hooks/useFavorites.js'
import { scoreBreeds } from '../utils/scorer.js'

const matchSignals = [
  { icon: '⌂', label: 'Your home' },
  { icon: '◌', label: 'Your lifestyle' },
  { icon: '♡', label: 'Your perfect match' },
]

function HomePage() {
  const { breeds, status, retry } = useBreeds()
  const { favoriteIdSet, toggleFavorite } = useFavorites()
  const [isQuizOpen, setIsQuizOpen] = useState(false)
  const [isExplorerOpen, setIsExplorerOpen] = useState(false)
  const [isComparisonOpen, setIsComparisonOpen] = useState(false)
  const [comparisonIds, setComparisonIds] = useState([])
  const [lifestyleProfile, setLifestyleProfile] = useState(null)
  const hasBreedData = breeds.length > 0
  const recommendations = useMemo(() => {
    if (!lifestyleProfile || breeds.length === 0) {
      return []
    }

    return scoreBreeds(breeds, lifestyleProfile.answers).slice(0, 3)
  }, [breeds, lifestyleProfile])

  function getBreedStatusMessage() {
    if (status === 'loading') {
      return hasBreedData
        ? `Refreshing ${breeds.length} saved breed profiles…`
        : 'Loading breed profiles…'
    }

    if (status === 'error') {
      return 'Breed data could not load. Check your connection and try again.'
    }

    if (status === 'stale') {
      return `Showing ${breeds.length} saved breed profiles. We could not refresh them.`
    }

    return `${breeds.length} breed profiles ready to match`
  }

  function openQuiz() {
    setIsExplorerOpen(false)
    setIsQuizOpen(true)
  }

  function closeQuiz() {
    setIsQuizOpen(false)
  }

  function openExplorer() {
    setIsQuizOpen(false)
    setIsComparisonOpen(false)
    setIsExplorerOpen(true)
  }

  function openComparison() {
    setIsExplorerOpen(false)
    setIsComparisonOpen(true)
  }

  function toggleComparison(breedId) {
    setComparisonIds((currentIds) => {
      if (currentIds.includes(breedId)) return currentIds.filter((id) => id !== breedId)
      return currentIds.length < 3 ? [...currentIds, breedId] : currentIds
    })
  }

  function saveProfile(profile) {
    setLifestyleProfile(profile)
    setIsQuizOpen(false)
  }

  function returnHome() {
    setLifestyleProfile(null)
    setIsQuizOpen(false)
    setIsExplorerOpen(false)
    setIsComparisonOpen(false)
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="PawMatch AI home" onClick={returnHome}>
          <span className="brand-mark" aria-hidden="true">✦</span>
          <span>PawMatch<span className="brand-accent">AI</span></span>
        </a>

        {!isQuizOpen && !isExplorerOpen && !lifestyleProfile && (
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#how-it-works">How it works</a>
            <a href="#why-pawmatch">Why PawMatch</a>
            <button className="nav-button" type="button" onClick={openExplorer}>Breed library</button>
          </nav>
        )}

        {!(lifestyleProfile && !isQuizOpen && !isExplorerOpen && !isComparisonOpen) && (
          <button
            className="header-cta"
            type="button"
            onClick={isQuizOpen ? closeQuiz : isComparisonOpen ? openExplorer : isExplorerOpen ? returnHome : openQuiz}
          >
            {isQuizOpen
              ? 'Exit quiz'
              : isComparisonOpen
                ? 'Back to library'
                : isExplorerOpen
                  ? 'Back to home'
                  : 'Find your match'}
          </button>
        )}
      </header>

      {isQuizOpen ? (
        <LifestyleQuiz
          initialAnswers={lifestyleProfile?.answers}
          onCancel={closeQuiz}
          onComplete={saveProfile}
        />
      ) : isComparisonOpen ? (
        <ComparisonView breeds={comparisonIds.map((id) => breeds.find((breed) => breed.id === id)).filter(Boolean)} onBack={openExplorer} onRemove={toggleComparison} />
      ) : isExplorerOpen ? (
        <BreedExplorer
          breeds={breeds}
          status={status}
          favoriteIdSet={favoriteIdSet}
          comparisonIds={comparisonIds}
          onOpenComparison={openComparison}
          onRetry={retry}
          onToggleComparison={toggleComparison}
          onToggleFavorite={toggleFavorite}
        />
      ) : lifestyleProfile ? (
        <RecommendationResults
          matches={recommendations}
          status={status}
          favoriteIdSet={favoriteIdSet}
          onEdit={openQuiz}
          onRetry={retry}
          onStartOver={returnHome}
          onToggleFavorite={toggleFavorite}
        />
      ) : (
        <>
          <section className="hero" id="top" aria-labelledby="hero-title">
            <div className="hero-copy">
              <p className="eyebrow"><span aria-hidden="true">✦</span> Explainable breed matching</p>
              <h1 id="hero-title">Find a dog that fits <em>your</em> life.</h1>
              <p className="hero-description">PawMatch compares your home, routine and experience with real breed traits—then clearly explains every recommendation.</p>
              <div className="hero-actions">
                <button className="button button-primary" type="button" onClick={openQuiz}>
                  Start finding your match <span aria-hidden="true">→</span>
                </button>
                <a className="text-link" href="#why-pawmatch">See how we match <span aria-hidden="true">↗</span></a>
              </div>
              <p className="privacy-note"><span aria-hidden="true">●</span> Your preferences stay on your device</p>
              <div
                className={`data-status data-status-${status}`}
                aria-live="polite"
                role={status === 'error' ? 'alert' : 'status'}
              >
                <span className="data-status-icon" aria-hidden="true">
                  {status === 'error' ? '!' : '✦'}
                </span>
                <span>{getBreedStatusMessage()}</span>
                {(status === 'error' || status === 'stale') && (
                  <button className="retry-button" type="button" onClick={retry}>
                    Try again
                  </button>
                )}
              </div>
            </div>

            <div className="hero-art" aria-hidden="true">
              <div className="sun"></div>
              <div className="art-card art-card-top">best friend energy</div>
              <div className="art-card art-card-bottom">tailored to you</div>
              <div className="dog-illustration">
                <div className="dog-ear dog-ear-left"></div>
                <div className="dog-ear dog-ear-right"></div>
                <div className="dog-head"><span className="dog-eye dog-eye-left"></span><span className="dog-eye dog-eye-right"></span><span className="dog-muzzle"><i></i></span></div>
                <div className="dog-body"><span className="dog-spot"></span></div>
                <div className="dog-tail"></div>
              </div>
              <span className="spark spark-one">✦</span><span className="spark spark-two">✦</span>
            </div>
          </section>

          <section className="signal-strip" aria-label="What PawMatch considers">
            {matchSignals.map((signal, index) => (
              <div className="signal" key={signal.label}>
                <span className="signal-number">0{index + 1}</span><span className="signal-icon" aria-hidden="true">{signal.icon}</span><span>{signal.label}</span>
              </div>
            ))}
          </section>

          <section className="how-it-works" id="how-it-works" aria-labelledby="how-title">
            <div className="section-heading"><p className="eyebrow">A recommendation you can understand</p><h2 id="how-title">Good matches start with the right questions.</h2></div>
            <div className="steps-grid">
              <article className="step-card"><span className="step-number">01</span><h3>Tell us about your world</h3><p>Share your home, available exercise time, grooming preference and dog experience.</p></article>
              <article className="step-card step-card-highlight"><span className="step-number">02</span><h3>We compare the details</h3><p>Each breed is scored against published traits, with clear weights for every preference.</p></article>
              <article className="step-card"><span className="step-number">03</span><h3>Meet your best fits</h3><p>Explore your top matches, the trade-offs, and the reasons behind every score.</p></article>
            </div>
          </section>

          <section className="principles" id="why-pawmatch" aria-labelledby="principles-title">
            <div><p className="eyebrow">No black boxes. No guesswork.</p><h2 id="principles-title">Every match comes with a reason.</h2></div>
            <p>A dog is a long-term commitment. PawMatch makes the recommendation process transparent, so you can decide with confidence—not just a percentage.</p>
          </section>
        </>
      )}
    </main>
  )
}

export default HomePage
