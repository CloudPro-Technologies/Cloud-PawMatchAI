import { useState } from 'react'
import LifestyleQuiz from '../components/quiz/LifestyleQuiz.jsx'
import { useBreeds } from '../hooks/useBreeds.js'

const matchSignals = [
  { icon: '⌂', label: 'Your home' },
  { icon: '◌', label: 'Your lifestyle' },
  { icon: '♡', label: 'Your perfect match' },
]

function HomePage() {
  const { breeds, status, retry } = useBreeds()
  const [isQuizOpen, setIsQuizOpen] = useState(false)
  const [lifestyleProfile, setLifestyleProfile] = useState(null)
  const hasBreedData = breeds.length > 0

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
    setIsQuizOpen(true)
  }

  function saveProfile(profile) {
    setLifestyleProfile(profile)
    setIsQuizOpen(false)
  }

  function returnHome() {
    setLifestyleProfile(null)
    setIsQuizOpen(false)
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="PawMatch AI home" onClick={returnHome}>
          <span className="brand-mark" aria-hidden="true">✦</span>
          <span>PawMatch<span className="brand-accent">AI</span></span>
        </a>

        {!isQuizOpen && !lifestyleProfile && (
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#how-it-works">How it works</a>
            <a href="#why-pawmatch">Why PawMatch</a>
          </nav>
        )}

        <button
          className="header-cta"
          type="button"
          onClick={isQuizOpen ? returnHome : openQuiz}
        >
          {isQuizOpen ? 'Exit quiz' : lifestyleProfile ? 'Edit answers' : 'Find your match'}
        </button>
      </header>

      {isQuizOpen ? (
        <LifestyleQuiz
          initialAnswers={lifestyleProfile?.answers}
          onCancel={returnHome}
          onComplete={saveProfile}
        />
      ) : lifestyleProfile ? (
        <section className="profile-ready" aria-labelledby="profile-ready-title">
          <p className="eyebrow">Your PawMatch profile</p>
          <h1 id="profile-ready-title">Your preferences are ready.</h1>
          <p>
            We have captured the lifestyle details that will guide your breed
            recommendations.
          </p>
          <dl className="profile-summary">
            {lifestyleProfile.summary.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          <div className="profile-actions">
            <button className="button button-primary" type="button" onClick={openQuiz}>
              Edit my answers <span aria-hidden="true">→</span>
            </button>
            <button className="back-button" type="button" onClick={returnHome}>
              Return home
            </button>
          </div>
        </section>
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
