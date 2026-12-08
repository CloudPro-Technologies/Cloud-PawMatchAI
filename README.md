# PawMatch AI

PawMatch AI is an explainable dog-breed recommender. Visitors answer six
lifestyle questions, then receive breed suggestions with a visible score
breakdown, strengths, and trade-offs.

## Features

- Explainable local recommendation scoring—no hidden model or API key
- Dog API v2 breed data with browser caching
- Accessible six-step lifestyle questionnaire
- Top-three recommendations with reasons and trade-offs
- Breed Library with search, favourites, and comparison mode
- Trait comparison with simple 1–5 bar visualisations
- Responsive layout, reduced-motion support, loading and error states
- Image attribution displayed alongside Dog API photographs

## How matching works

PawMatch compares a visitor's home, children-at-home situation, exercise
time, grooming tolerance, size preference, and dog experience with published
breed traits. Each recommendation shows the individual criteria and their
weights, so the final score can be inspected rather than trusted blindly.

PawMatch is decision support only. Individual dogs vary, so visitors should
also meet a dog and seek guidance from reputable shelters, rescues, or
breeders.

## Tech stack

- React 19
- Vite
- Plain JavaScript and custom CSS
- [Dog API v2](https://dogapi.dog/docs/api-v2)

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Data and image credits

Breed profiles and photographs come from Dog API v2. The application displays
the attribution supplied for every Dog API image. Breed data is cached in
`localStorage` for six hours, and favourite breed IDs are saved locally in the
same browser.
