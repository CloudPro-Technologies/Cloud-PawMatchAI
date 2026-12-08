import { useEffect, useRef, useState } from 'react'

const questions = [
  {
    id: 'homeType',
    eyebrow: 'Your home',
    question: 'What kind of home will your dog share?',
    helperText: 'Space and access to the outdoors help us assess lifestyle fit.',
    options: [
      { value: 'apartment', label: 'Apartment or unit', description: 'Compact indoor space' },
      { value: 'houseNoYard', label: 'House without a yard', description: 'Regular walks are available' },
      { value: 'houseWithYard', label: 'House with a secure yard', description: 'Private outdoor space' },
      { value: 'rural', label: 'Rural or large property', description: 'Plenty of open space' },
    ],
  },
  {
    id: 'children',
    eyebrow: 'Your household',
    question: 'What is your children-at-home situation?',
    helperText: 'This helps prioritise breeds known to be comfortable around children.',
    options: [
      { value: 'none', label: 'No children at home', description: 'Adult-only household' },
      { value: 'young', label: 'Young children', description: 'Children under 10 at home' },
      { value: 'older', label: 'Older children', description: 'Children aged 10 or over' },
      { value: 'visiting', label: 'Children visit often', description: 'Family or friends visit regularly' },
    ],
  },
  {
    id: 'exerciseMinutes',
    eyebrow: 'Your routine',
    question: 'How much daily exercise can you reliably offer?',
    helperText: 'Choose the time you can keep up on most days, not just your busiest weekend.',
    options: [
      { value: '20', label: 'Around 20 minutes', description: 'Short, gentle daily walks' },
      { value: '45', label: 'Around 45 minutes', description: 'A steady daily routine' },
      { value: '60', label: 'Around 60 minutes', description: 'An active daily schedule' },
      { value: '90', label: '90 minutes or more', description: 'High-energy adventures welcome' },
    ],
  },
  {
    id: 'groomingTolerance',
    eyebrow: 'Care preferences',
    question: 'How much grooming suits your routine?',
    helperText: 'This includes brushing, coat care and professional grooming needs.',
    options: [
      { value: 'low', label: 'Keep it minimal', description: 'Low-maintenance coat care' },
      { value: 'medium', label: 'A regular routine is fine', description: 'Weekly brushing is manageable' },
      { value: 'high', label: 'Happy to put in the time', description: 'Frequent care is no problem' },
    ],
  },
  {
    id: 'desiredSize',
    eyebrow: 'Your preference',
    question: 'Which dog size feels right for you?',
    helperText: 'We use adult breed weight to find the closest fit.',
    options: [
      { value: 'small', label: 'Small', description: 'Easy to lift and share small spaces' },
      { value: 'medium', label: 'Medium', description: 'A versatile everyday companion' },
      { value: 'large', label: 'Large', description: 'A bigger dog with a bigger presence' },
      { value: 'any', label: 'Open to any size', description: 'Lifestyle fit matters most' },
    ],
  },
  {
    id: 'experience',
    eyebrow: 'Your experience',
    question: 'How experienced are you with dogs?',
    helperText: 'There is no wrong answer—this helps us set realistic training expectations.',
    options: [
      { value: 'firstTime', label: 'First-time owner', description: 'I am new to caring for a dog' },
      { value: 'someExperience', label: 'Some experience', description: 'I have lived with or cared for dogs before' },
      { value: 'experienced', label: 'Very experienced', description: 'I am confident with training and care' },
    ],
  },
]

function LifestyleQuiz({ initialAnswers = {}, onCancel, onComplete }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState(initialAnswers)
  const [error, setError] = useState('')
  const headingRef = useRef(null)
  const currentQuestion = questions[currentStep]
  const selectedAnswer = answers[currentQuestion.id]
  const isLastQuestion = currentStep === questions.length - 1

  useEffect(() => {
    headingRef.current?.focus()
  }, [currentStep])

  function chooseAnswer(value) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [currentQuestion.id]: value,
    }))
    setError('')
  }

  function goBack() {
    if (currentStep === 0) {
      onCancel()
      return
    }

    setCurrentStep((step) => step - 1)
    setError('')
  }

  function continueQuiz() {
    if (!selectedAnswer) {
      setError('Choose an option before continuing.')
      return
    }

    if (isLastQuestion) {
      const summary = questions.map((question) => {
        const selectedOption = question.options.find(
          (option) => option.value === answers[question.id],
        )

        return {
          label: question.eyebrow,
          value: selectedOption?.label ?? 'Not selected',
        }
      })

      onComplete({ answers, summary })
      return
    }

    setCurrentStep((step) => step + 1)
    setError('')
  }

  return (
    <section className="quiz-shell" aria-labelledby="quiz-title">
      <div className="quiz-intro">
        <p className="eyebrow">Build your PawMatch profile</p>
        <h1 id="quiz-title" ref={headingRef} tabIndex="-1">
          A few thoughtful questions, then better matches.
        </h1>
        <p>
          Answer based on your typical routine. You can change anything before
          we recommend breeds.
        </p>
      </div>

      <div className="quiz-card">
        <div className="quiz-progress-header">
          <span>Question {currentStep + 1} of {questions.length}</span>
          <span>{Math.round(((currentStep + 1) / questions.length) * 100)}% complete</span>
        </div>
        <div
          className="quiz-progress-track"
          role="progressbar"
          aria-label="Questionnaire progress"
          aria-valuemin="1"
          aria-valuemax={questions.length}
          aria-valuenow={currentStep + 1}
        >
          <span style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }} />
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            continueQuiz()
          }}
        >
          <fieldset>
            <legend>{currentQuestion.question}</legend>
            <p className="quiz-helper" id={`${currentQuestion.id}-helper`}>
              {currentQuestion.helperText}
            </p>
            <div className="quiz-options" aria-describedby={`${currentQuestion.id}-helper`}>
              {currentQuestion.options.map((option) => {
                const optionId = `${currentQuestion.id}-${option.value}`

                return (
                  <div className="quiz-option" key={option.value}>
                    <input
                      id={optionId}
                      name={currentQuestion.id}
                      type="radio"
                      value={option.value}
                      checked={selectedAnswer === option.value}
                      onChange={() => chooseAnswer(option.value)}
                    />
                    <label htmlFor={optionId}>
                      <span>{option.label}</span>
                      <small>{option.description}</small>
                    </label>
                  </div>
                )
              })}
            </div>
          </fieldset>

          {error && <p className="quiz-error" role="alert">{error}</p>}

          <div className="quiz-actions">
            <button className="back-button" type="button" onClick={goBack}>
              {currentStep === 0 ? 'Back to home' : 'Back'}
            </button>
            <button className="button button-primary" type="submit">
              {isLastQuestion ? 'Save my profile' : 'Continue'} <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default LifestyleQuiz
