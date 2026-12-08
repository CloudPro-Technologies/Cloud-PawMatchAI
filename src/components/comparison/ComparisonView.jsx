const traits = [
  ['energy', 'Energy'], ['trainability', 'Trainability'], ['shedding', 'Shedding'],
  ['grooming', 'Grooming'], ['good_with_children', 'Child-friendly'],
  ['good_with_dogs', 'Dog-friendly'], ['apartment_friendly', 'Apartment-friendly'],
]

const seriesColors = ['#6c63ff', '#e85d98', '#1686a7']

function traitValue(breed, trait) {
  return typeof breed.traits?.[trait] === 'number' ? breed.traits[trait] : 0
}

function ComparisonView({ breeds, onBack, onRemove }) {
  if (breeds.length < 2) {
    return <section className="comparison-empty"><p className="eyebrow">Breed comparison</p><h1>Select at least two breeds to compare.</h1><button className="button button-primary" type="button" onClick={onBack}>Open breed library <span aria-hidden="true">→</span></button></section>
  }

  return (
    <section className="comparison-shell" aria-labelledby="comparison-title">
      <div className="comparison-intro"><p className="eyebrow">Breed comparison</p><h1 id="comparison-title">See the traits side by side.</h1><p>Each bar uses a simple 1–5 rating. Longer bars mean more of that trait.</p></div>
      <div className="comparison-selection" aria-label="Selected breeds">
        {breeds.map((breed, index) => <div key={breed.id}><span className="legend-swatch" style={{ background: seriesColors[index] }}></span><strong>{breed.name}</strong><button className="comparison-remove" type="button" onClick={() => onRemove(breed.id)} aria-label={`Remove ${breed.name} from comparison`}><span aria-hidden="true">×</span></button></div>)}
      </div>
      <section className="trait-snapshot" aria-labelledby="snapshot-title"><div><h2 id="snapshot-title">Trait snapshot</h2><p>Compare the same trait across each selected breed.</p></div>{traits.map(([trait, label]) => <div className="trait-row" key={trait}><h3>{label}</h3><div>{breeds.map((breed, index) => { const value = traitValue(breed, trait); return <div className="trait-value" key={breed.id}><span>{breed.name}</span><span className="trait-bar" role="progressbar" aria-label={`${breed.name} ${label}: ${value} out of 5`} aria-valuemin="0" aria-valuemax="5" aria-valuenow={value}><i style={{ width: `${value * 20}%`, background: seriesColors[index] }}></i></span><strong>{value ? `${value}/5` : '—'}</strong></div> })}</div></div>)}</section>
    </section>
  )
}

export default ComparisonView
