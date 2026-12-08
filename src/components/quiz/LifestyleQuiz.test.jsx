import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import LifestyleQuiz from './LifestyleQuiz.jsx'

function renderQuiz() {
  return render(
    <LifestyleQuiz
      onCancel={vi.fn()}
      onComplete={vi.fn()}
    />,
  )
}

describe('LifestyleQuiz', () => {
  it('shows a helpful validation message when a visitor continues without an answer', async () => {
    const user = userEvent.setup()
    renderQuiz()

    await user.click(screen.getByRole('button', { name: /continue/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose an option before continuing.',
    )
  })

  it('moves a visitor to the next question after they select an answer', async () => {
    const user = userEvent.setup()
    renderQuiz()

    await user.click(screen.getByRole('radio', { name: /apartment or unit/i }))
    await user.click(screen.getByRole('button', { name: /continue/i }))

    expect(
      screen.getByText('What is your children-at-home situation?'),
    ).toBeInTheDocument()
    expect(screen.getByText('Question 2 of 6')).toBeInTheDocument()
  })
})
