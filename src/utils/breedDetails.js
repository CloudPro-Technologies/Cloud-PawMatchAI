export function getAverageWeight(breed) {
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

export function getBreedSize(breed) {
  const averageWeight = getAverageWeight(breed)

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

export function getBreedImageUrl(breed) {
  return breed.primaryImage?.medium ?? breed.primaryImage?.thumb ?? breed.primaryImage?.url
}
