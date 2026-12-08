const BREEDS_ENDPOINT =
  'https://dogapi.dog/api/v2/breeds?filter[has_images]=true&page[size]=1000'

function normaliseBreed({ id, attributes = {} }) {
  const images = Array.isArray(attributes.images) ? attributes.images : []

  return {
    id,
    name: attributes.name ?? 'Unknown breed',
    description: attributes.description ?? '',
    hypoallergenic: Boolean(attributes.hypoallergenic),
    life: attributes.life ?? null,
    maleWeight: attributes.male_weight ?? null,
    femaleWeight: attributes.female_weight ?? null,
    maleHeight: attributes.male_height ?? null,
    femaleHeight: attributes.female_height ?? null,
    origin: attributes.origin ?? null,
    coat: attributes.coat ?? {},
    traits: attributes.traits ?? {},
    images,
    primaryImage: images[0] ?? null,
    sources: Array.isArray(attributes.sources) ? attributes.sources : [],
  }
}

export async function fetchBreeds({ signal } = {}) {
  const response = await fetch(BREEDS_ENDPOINT, { signal })

  if (!response.ok) {
    throw new Error(`Dog API request failed with status ${response.status}.`)
  }

  const body = await response.json()

  if (!Array.isArray(body.data)) {
    throw new Error('Dog API returned an unexpected breed response.')
  }

  return body.data
    .map(normaliseBreed)
    .sort((firstBreed, secondBreed) => firstBreed.name.localeCompare(secondBreed.name))
}
