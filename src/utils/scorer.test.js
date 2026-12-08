import { describe, expect, it } from 'vitest'
import { scoreBreed, scoreBreeds } from './scorer.js'

const apartmentPreferences = {
  homeType: 'apartment',
  children: 'none',
  exerciseMinutes: 30,
  groomingTolerance: 'low',
  desiredSize: 'small',
  experience: 'firstTime',
}

const apartmentCompanion = {
  id: 'apartment-companion',
  maleWeight: { min: 4, max: 6 },
  traits: {
    apartment_friendly: 5,
    energy: 2,
    exercise_minutes: 30,
    grooming: 1,
    trainability: 5,
  },
}

const demandingOutdoorDog = {
  id: 'demanding-outdoor-dog',
  maleWeight: { min: 30, max: 40 },
  traits: {
    apartment_friendly: 1,
    energy: 5,
    exercise_minutes: 120,
    grooming: 5,
    trainability: 1,
  },
}

describe('scoreBreed', () => {
  it('gives a perfect score when every trait suits the visitor', () => {
    const match = scoreBreed(apartmentCompanion, apartmentPreferences)

    expect(match.score).toBe(100)
    expect(match.tradeoffs).toEqual([])
  })

  it('does not include children as a criterion when the visitor has no children', () => {
    const match = scoreBreed(apartmentCompanion, apartmentPreferences)

    expect(match.criteria.map((criterion) => criterion.key)).not.toContain('children')
  })
})

describe('scoreBreeds', () => {
  it('places the stronger lifestyle match before a less suitable breed', () => {
    const matches = scoreBreeds(
      [demandingOutdoorDog, apartmentCompanion],
      apartmentPreferences,
    )

    expect(matches.map((match) => match.breed.id)).toEqual([
      'apartment-companion',
      'demanding-outdoor-dog',
    ])
  })
})
