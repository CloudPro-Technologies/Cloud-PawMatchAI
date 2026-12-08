const WEIGHTS = {
  home: 20,
  children: 15,
  exercise: 20,
  grooming: 15,
  size: 15,
  experience: 15,
}

const groomingCapacity = {
  low: 2,
  medium: 3,
  high: 5,
}

const sizeOrder = ['small', 'medium', 'large']

function clamp(value, minimum = 0, maximum = 1) {
  return Math.min(Math.max(value, minimum), maximum)
}

function traitScore(value, fallback = 0.5) {
  if (typeof value !== 'number') {
    return fallback
  }

  return clamp(value / 5)
}

function formatTrait(value) {
  return typeof value === 'number' ? `${value}/5` : 'not listed'
}

function getAverageWeight(breed) {
  const ranges = [breed.maleWeight, breed.femaleWeight].filter(
    (range) => typeof range?.min === 'number' && typeof range?.max === 'number',
  )

  if (ranges.length === 0) {
    return null
  }

  const total = ranges.reduce(
    (sum, range) => sum + (range.min + range.max) / 2,
    0,
  )

  return total / ranges.length
}

function getSizeCategory(averageWeight) {
  if (averageWeight === null) {
    return null
  }

  if (averageWeight <= 10) {
    return 'small'
  }

  if (averageWeight <= 25) {
    return 'medium'
  }

  return 'large'
}

function homeFit(traits, homeType) {
  const apartmentFriendly = traitScore(traits.apartment_friendly)
  const energy = traitScore(traits.energy)

  const scores = {
    apartment: apartmentFriendly,
    houseNoYard: 0.45 + apartmentFriendly * 0.55,
    houseWithYard: 0.65 + energy * 0.2 + apartmentFriendly * 0.15,
    rural: 0.65 + energy * 0.35,
  }

  const score = clamp(scores[homeType] ?? 0.5)
  const labels = {
    apartment: `Apartment-friendly rating: ${formatTrait(traits.apartment_friendly)}`,
    houseNoYard: `Works best with regular outdoor access; apartment rating: ${formatTrait(traits.apartment_friendly)}`,
    houseWithYard: `A secure yard supports this breed’s energy needs`,
    rural: `Open space supports this breed’s energy needs`,
  }

  return { key: 'home', label: 'Home fit', score, summary: labels[homeType] ?? 'Home fit based on available breed traits' }
}

function childrenFit(traits, children) {
  const childFriendly = traitScore(traits.good_with_children)
  let score = childFriendly

  if (children === 'older') {
    score = 0.55 + childFriendly * 0.45
  }

  if (children === 'visiting') {
    score = 0.65 + childFriendly * 0.35
  }

  return {
    key: 'children',
    label: 'Children fit',
    score: clamp(score),
    summary: `Good-with-children rating: ${formatTrait(traits.good_with_children)}`,
  }
}

function exerciseFit(traits, exerciseMinutes) {
  const availableMinutes = Number(exerciseMinutes) || 45
  const requiredMinutes = typeof traits.exercise_minutes === 'number'
    ? traits.exercise_minutes
    : 60
  const shortfall = Math.max(requiredMinutes - availableMinutes, 0)
  const score = shortfall === 0
    ? 1
    : clamp(1 - shortfall / Math.max(requiredMinutes, 30))

  return {
    key: 'exercise',
    label: 'Exercise fit',
    score,
    summary: `Needs about ${requiredMinutes} min daily; you can offer ${availableMinutes} min`,
  }
}

function groomingFit(traits, tolerance) {
  const grooming = typeof traits.grooming === 'number' ? traits.grooming : 3
  const capacity = groomingCapacity[tolerance] ?? 3
  const score = grooming <= capacity
    ? 1
    : clamp(1 - (grooming - capacity) / 4)

  return {
    key: 'grooming',
    label: 'Grooming fit',
    score,
    summary: `Grooming rating: ${formatTrait(traits.grooming)}; your preference allows ${capacity}/5`,
  }
}

function sizeFit(breed, desiredSize) {
  const averageWeight = getAverageWeight(breed)
  const breedSize = getSizeCategory(averageWeight)
  let score = 0.5

  if (desiredSize === 'any') {
    score = 1
  } else if (breedSize) {
    const distance = Math.abs(sizeOrder.indexOf(desiredSize) - sizeOrder.indexOf(breedSize))
    score = distance === 0 ? 1 : distance === 1 ? 0.55 : 0.15
  }

  const weightLabel = averageWeight === null
    ? 'Average weight is not listed'
    : `Average adult weight: about ${Math.round(averageWeight)} kg`

  return {
    key: 'size',
    label: 'Size fit',
    score,
    summary: breedSize ? `${weightLabel} (${breedSize})` : weightLabel,
  }
}

function experienceFit(traits, experience) {
  const trainability = traitScore(traits.trainability)
  const scores = {
    firstTime: trainability,
    someExperience: 0.6 + trainability * 0.4,
    experienced: 1,
  }

  return {
    key: 'experience',
    label: 'Experience fit',
    score: clamp(scores[experience] ?? 0.5),
    summary: `Trainability rating: ${formatTrait(traits.trainability)}`,
  }
}

function createCriterion(result, weight) {
  return {
    ...result,
    weight,
    percentage: Math.round(result.score * 100),
    weightedPoints: Number((result.score * weight).toFixed(2)),
  }
}

export function scoreBreed(breed, preferences) {
  const traits = breed.traits ?? {}
  const criteria = [
    createCriterion(homeFit(traits, preferences.homeType), WEIGHTS.home),
    createCriterion(exerciseFit(traits, preferences.exerciseMinutes), WEIGHTS.exercise),
    createCriterion(groomingFit(traits, preferences.groomingTolerance), WEIGHTS.grooming),
    createCriterion(sizeFit(breed, preferences.desiredSize), WEIGHTS.size),
    createCriterion(experienceFit(traits, preferences.experience), WEIGHTS.experience),
  ]

  if (preferences.children !== 'none') {
    criteria.splice(1, 0, createCriterion(childrenFit(traits, preferences.children), WEIGHTS.children))
  }

  const totalWeight = criteria.reduce((sum, criterion) => sum + criterion.weight, 0)
  const totalPoints = criteria.reduce(
    (sum, criterion) => sum + criterion.weightedPoints,
    0,
  )
  const score = Math.round((totalPoints / totalWeight) * 100)
  const orderedCriteria = [...criteria].sort((first, second) => second.percentage - first.percentage)

  return {
    breed,
    score,
    criteria,
    reasons: orderedCriteria
      .filter((criterion) => criterion.percentage >= 80)
      .slice(0, 3),
    tradeoffs: [...criteria]
      .filter((criterion) => criterion.percentage < 70)
      .sort((first, second) => first.percentage - second.percentage),
  }
}

export function scoreBreeds(breeds, preferences) {
  return breeds
    .map((breed) => scoreBreed(breed, preferences))
    .sort((firstMatch, secondMatch) => secondMatch.score - firstMatch.score)
}

export const scoringWeights = WEIGHTS
