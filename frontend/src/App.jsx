
import { useEffect, useState } from 'react'
import './App.css'

const initialForm = {
  nitrogen: '90',
  phosphorus: '42',
  potassium: '43',
  temperature: '20.8',
  humidity: '82',
  ph: '6.5',
  rainfall: '202',
  moisture: '45',
  carbon: '1.5',
  soil: 'Loamy',
  planting_date: new Date().toISOString().slice(0, 10),
  expected_harvest_date: '',
}

const menu = [
  'Dashboard',
  'Crop Recommendation',
  'Explainable AI',
  'Fertilizer Schedule',
  'Irrigation',
  'Farmer Marketplace',
]

function CropRecommendation({ onResult }) {
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    onResult(null)

    const numericFields = [
      'nitrogen', 'phosphorus', 'potassium', 'temperature',
      'humidity', 'ph', 'rainfall', 'moisture', 'carbon',
    ]

    const payload = { ...form }
    for (const field of numericFields) {
      payload[field] = Number(form[field])
    }

    if (!payload.expected_harvest_date) {
      delete payload.expected_harvest_date
    }

    try {
      const response = await fetch('/api/crop-cycles/predict/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || `Request failed (${response.status})`
        )
      }

      onResult(data)
    } catch (err) {
      setError(
        `${err.message}. Check that Django is running on port 8001.`
      )
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    ['nitrogen', 'Nitrogen (N)', 'mg/kg'],
    ['phosphorus', 'Phosphorus (P)', 'mg/kg'],
    ['potassium', 'Potassium (K)', 'mg/kg'],
    ['temperature', 'Temperature', '°C'],
    ['humidity', 'Humidity', '%'],
    ['ph', 'Soil pH', 'pH'],
    ['rainfall', 'Rainfall', 'mm'],
    ['moisture', 'Soil moisture', '%'],
    ['carbon', 'Carbon', '%'],
  ]

  return (
    <div className="page-stack">
      <section className="content-card">
        <div className="section-heading">
          <h2>Soil and environmental conditions</h2>
          <p>
            Enter your field measurements to generate a crop
            recommendation and fertilizer schedule.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {fields.map(([name, label, unit]) => (
              <label className="field" key={name}>
                <span>{label}</span>
                <div className="input-with-unit">
                  <input
                    type="number"
                    name={name}
                    value={form[name]}
                    onChange={updateField}
                    step="any"
                    required
                  />
                  <small>{unit}</small>
                </div>
              </label>
            ))}

            <label className="field">
              <span>Soil type</span>
              <select
                name="soil"
                value={form.soil}
                onChange={updateField}
                required
              >
                {[
                  'Loamy', 'Sandy', 'Clayey', 'Black',
                  'Red', 'Silt', 'Clay', 'Alluvial',
                ].map((soil) => (
                  <option key={soil} value={soil}>{soil}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Planting date</span>
              <input
                type="date"
                name="planting_date"
                value={form.planting_date}
                onChange={updateField}
                required
              />
            </label>

            <label className="field">
              <span>Expected harvest date (optional)</span>
              <input
                type="date"
                name="expected_harvest_date"
                value={form.expected_harvest_date}
                onChange={updateField}
                min={form.planting_date}
              />
            </label>
          </div>

          <p className="form-note">
            Sample values are prefilled for testing. Replace them with
            actual field measurements before using the recommendation.
          </p>

          {error && <div className="error-message">{error}</div>}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Analyzing field data…' : 'Generate recommendation →'}
          </button>
        </form>
      </section>
    </div>
  )
}

function RecommendationResult({ result }) {
  if (!result) return null

  const prediction = result.prediction || {}
  const features = prediction.feature_contributions || []
  const applications = result.fertilizer_applications || []

  return (
    <div className="page-stack result-stack">
      <section className="result-banner">
        <p className="welcome-tag">YOUR CROP RECOMMENDATION</p>
        <h2>{prediction.crop || 'Crop not available'}</h2>
        <p>
          Model predicted probability:{' '}
          {typeof prediction.crop_probability === 'number'
            ? `${(prediction.crop_probability * 100).toFixed(1)}%`
            : 'Not provided'}
        </p>
        <p className="result-disclaimer">
          This is a model prediction, not a guarantee of crop success.
          Validate decisions with local agricultural guidance.
        </p>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <h2>Why did the model recommend {prediction.crop}?</h2>
          <p>SHAP feature contributions for this prediction.</p>
        </div>

        {features.length === 0 ? (
          <p>No SHAP explanation was returned by the API.</p>
        ) : (
          <div className="shap-list">
            {features.map((feature) => {
              const value = Number(feature.shap_value) || 0
              const width = Math.min(
                100,
                Math.abs(value) /
                Math.max(
                  ...features.map((item) =>
                    Math.abs(Number(item.shap_value) || 0)
                  ),
                  0.000001
                ) * 100
              )

              return (
                <div className="shap-row" key={feature.feature}>
                  <div className="shap-heading">
                    <strong>{feature.label}</strong>
                    <span className={value < 0 ? 'negative' : 'positive'}>
                      {value > 0 ? '+' : ''}{value.toFixed(6)}
                    </span>
                  </div>
                  <div className="shap-track">
                    <div
                      className={`shap-bar ${value < 0 ? 'negative-bar' : ''}`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                  <p>
                    Input: {feature.input_value} ·{' '}
                    {value > 0
                      ? 'Supports this prediction'
                      : value < 0
                        ? 'Pushes away from this prediction'
                        : 'Neutral contribution'}
                  </p>
                </div>
              )
            })}
          </div>
        )}
        <p className="form-note">
          SHAP explains how the model reached its prediction; contributions
          are not percentages and do not establish agricultural causation.
        </p>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <h2>Fertilizer schedule created</h2>
          <p>Crop cycle #{result.crop_cycle?.id}</p>
        </div>
        <div className="table-scroll">
          <table className="schedule-table">
            <thead>
              <tr>
                <th>Stage</th>
                <th>Recommended date</th>
                <th>Fertilizer</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((item) => (
                <tr key={item.id}>
                  <td>{item.notes?.match(/Stage: ([^.]+)/)?.[1] || 'Scheduled stage'}</td>
                  <td>{item.recommended_date || 'Stage-based timing'}</td>
                  <td>{item.fertilizer || 'Decide at scheduled check'}</td>
                  <td>{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}




function FertilizerSchedule({ cycleId }) {
  const [cycles, setCycles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [success, setSuccess] = useState('')

  const [fieldData, setFieldData] = useState({
    temperature: '25',
    moisture: '45',
    rainfall: '100',
    ph: '6.5',
    nitrogen: '80',
    phosphorous: '40',
    potassium: '40',
    carbon: '1.5',
    soil: 'Loamy',
  })




  async function loadCycles() {
    if (!cycleId) {
      setCycles([])
      setError('')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`/api/crop-cycles/${cycleId}/`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not load this crop cycle.')
      }

      setCycles([data])
    } catch (err) {
      setCycles([])
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }




  // Load crop cycles when the page opens.
  // The button below allows refreshing the list.
  useEffect(() => {
    loadCycles()
  }, [cycleId])

  function updateField(event) {
    setFieldData({
      ...fieldData,
      [event.target.name]: event.target.value,
    })
  }

  async function recommendFertilizer(cycle, application) {
    setBusyId(application.id)
    setError('')
    setSuccess('')

    const payload = {
      ...fieldData,
      temperature: Number(fieldData.temperature),
      moisture: Number(fieldData.moisture),
      rainfall: Number(fieldData.rainfall),
      ph: Number(fieldData.ph),
      nitrogen: Number(fieldData.nitrogen),
      phosphorous: Number(fieldData.phosphorous),
      potassium: Number(fieldData.potassium),
      carbon: Number(fieldData.carbon),
    }

    try {
      const response = await fetch(
        `/api/crop-cycles/${cycle.id}/fertilizer/${application.id}/recommend/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Fertilizer prediction failed.')
      }

      setSuccess(
        `${data.fertilizer} recommended for ${data.stage}.`
      )
      await loadCycles()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function updateApplication(application, status) {
    setBusyId(application.id)
    setError('')
    setSuccess('')

    const payload = { status }
    if (status === 'APPLIED') {
      payload.application_date = new Date().toISOString().slice(0, 10)
    }

    try {
      const response = await fetch(
        `/api/crop-cycles/fertilizer/${application.id}/`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Could not update application.')
      }

      setSuccess(`Application #${application.id} marked ${status}.`)
      await loadCycles()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }



  return (
    <div className="page-stack">
      <section className="content-card">
        <div className="section-heading">
          <h2>Crop-cycle fertilizer management</h2>
          <p>
            Review scheduled applications and get a fresh recommendation
            using current field conditions.
          </p>
        </div>

        <div className="schedule-actions">
          <p className="schedule-intro">
            Your recommended crops and their fertilizer schedules appear below.
            Select an application to get a fresh fertilizer recommendation.
          </p>

          <button
            className="secondary-button"
            type="button"
            onClick={loadCycles}
            disabled={loading}
          >
            {loading ? 'Refreshing…' : '↻ Refresh crop cycles'}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {!loading && cycles.length === 0 && !error && (
          <p>No crop cycles found. Generate a crop recommendation first.</p>
        )}

        {cycles.map((cycle) => (
          <div key={cycle.id} className="cycle-block">
            <div className="cycle-heading">
              <div>
                <span className="cycle-label">CROP CYCLE #{cycle.id}</span>
                <h3>{cycle.crop}</h3>
                <p>
                  Planting: {cycle.planting_date}
                  {' · '}
                  Harvest: {cycle.expected_harvest_date || 'Not specified'}
                </p>
              </div>
              <span className="status-pill">{cycle.status}</span>
            </div>

            <div className="application-list">
              {(cycle.fertilizer_applications || []).map((application) => {
                const isBusy = busyId === application.id
                const decided =
                  application.fertilizer &&
                  application.fertilizer !== 'Not decided yet'

                return (
                  <article className="application-card" key={application.id}>
                    <div className="application-heading">
                      <div>
                        <span className="cycle-label">
                          APPLICATION #{application.id}
                        </span>
                        <h4>{application.stage}</h4>
                      </div>
                      <span className="status-pill">
                        {application.status}
                      </span>
                    </div>

                    <div className="application-details">
                      <div>
                        <span>Scheduled date</span>
                        <strong>
                          {application.recommended_date || 'Stage-based timing'}
                        </strong>
                      </div>
                      <div>
                        <span>Fertilizer</span>
                        <strong>{application.fertilizer || 'Not decided yet'}</strong>
                      </div>
                      <div>
                        <span>Nutrients</span>
                        <strong>
                          {(application.nutrients || []).join(', ') || 'Not specified'}
                        </strong>
                      </div>
                    </div>

                    <p className="application-notes">{application.notes}</p>

                    {application.status === 'PENDING' && (
                      <div className="application-buttons">
                        <button
                          type="button"
                          className="secondary-button"
                          disabled={isBusy}
                          onClick={() => recommendFertilizer(cycle, application)}
                        >
                          {isBusy ? 'Processing…' : 'Get fresh recommendation'}
                        </button>

                        <button
                          type="button"
                          className="secondary-button"
                          disabled={isBusy}
                          onClick={() => updateApplication(application, 'APPLIED')}
                        >
                          Mark applied
                        </button>

                        <button
                          type="button"
                          className="skip-button"
                          disabled={isBusy}
                          onClick={() => updateApplication(application, 'SKIPPED')}
                        >
                          Skip
                        </button>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </div>
        ))}
      </section>

      <section className="content-card">
        <div className="section-heading">
          <h2>Current field conditions</h2>
          <p>
            Enter updated measurements before requesting a fresh fertilizer
            recommendation. These sample values are for testing only.
          </p>
        </div>

        <div className="form-grid">
          {[
            ['temperature', 'Temperature'],
            ['moisture', 'Moisture'],
            ['rainfall', 'Rainfall'],
            ['ph', 'Soil pH'],
            ['nitrogen', 'Nitrogen'],
            ['phosphorous', 'Phosphorus'],
            ['potassium', 'Potassium'],
            ['carbon', 'Carbon'],
          ].map(([name, label]) => (
            <label className="field" key={name}>
              <span>{label}</span>
              <input
                type="number"
                step="any"
                name={name}
                value={fieldData[name]}
                onChange={updateField}
              />
            </label>
          ))}

          <label className="field">
            <span>Soil type</span>
            <select
              name="soil"
              value={fieldData.soil}
              onChange={updateField}
            >
              {[
                'Loamy', 'Sandy', 'Clayey', 'Black',
                'Red', 'Silt', 'Clay', 'Alluvial',
              ].map((soil) => (
                <option key={soil} value={soil}>{soil}</option>
              ))}
            </select>
          </label>
        </div>
      </section>
    </div>
  )
}




function App() {

  const [activePage, setActivePage] = useState('Dashboard')
  const [result, setResult] = useState(null)
  const [activeCycleId, setActiveCycleId] = useState(
    () => sessionStorage.getItem('agrisense_active_cycle_id') || ''
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🌿</span>
          <div>
            <h2>AgriSense AI</h2>
            <p>Smart Agriculture</p>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>
        <nav>
          {menu.map((item, index) => (
            <button
              key={item}
              className={`nav-item ${activePage === item ? 'active' : ''}`}
              onClick={() => setActivePage(item)}
            >
              <span>{['⌂', '🌾', '◈', '▤', '💧', '🛒'][index]}</span>
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          Agriculture Intelligence Platform
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">AGRICULTURAL DECISION SUPPORT</p>
            <h1>{activePage}</h1>
          </div>
          <div className="profile">
            <div className="avatar">F</div>
            <div><strong>Farmer</strong><p>Farm workspace</p></div>
          </div>
        </header>

        {activePage === 'Dashboard' && (
          <>
            <section className="welcome-card">
              <div>
                <p className="welcome-tag">INTELLIGENT FARMING</p>
                <h2>Grow smarter with AgriSense AI.</h2>
                <p>
                  Get crop recommendations, understand predictions and
                  manage your fertilizer schedule.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setActivePage('Crop Recommendation')}
                >
                  Recommend a crop →
                </button>
              </div>
              <div className="welcome-art">🌱</div>
            </section>
            <section className="content-card">
              <h2>Start with your field data</h2>
              <p>Generate a crop prediction and its SHAP explanation.</p>
              <button
                className="primary-button"
                onClick={() => setActivePage('Crop Recommendation')}
              >
                Open crop recommendation →
              </button>
            </section>
          </>
        )}

        {activePage === 'Crop Recommendation' && (
          <CropRecommendation
            onResult={(data) => {
              setResult(data)

              const cycleId = data?.crop_cycle?.id
              if (cycleId != null) {
                setActiveCycleId(String(cycleId))
                sessionStorage.setItem(
                  'agrisense_active_cycle_id',
                  String(cycleId)
                )
              }
            }}
          />
        )}

        {activePage === 'Crop Recommendation' && result && (
          <RecommendationResult result={result} />
        )}


        {activePage === 'Explainable AI' && (
          <section className="page-stack">
            {!result ? (
              <div className="content-card explain-empty">
                <div className="explain-icon">🔎</div>
                <h2>No crop explanation yet</h2>
                <p>
                  Generate a crop recommendation first. AgriSense AI will use
                  the actual SHAP values from your model to explain its prediction.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setActivePage('Crop Recommendation')}
                >
                  Generate crop recommendation →
                </button>
              </div>
            ) : (
              <>
                <section className="explain-hero">
                  <p className="welcome-tag">MODEL TRANSPARENCY</p>
                  <h2>Why was {result.prediction?.crop} recommended?</h2>
                  <p>
                    SHAP explains how each field measurement influenced the
                    model's prediction for this particular field.
                  </p>
                  <div className="explain-summary">
                    <div>
                      <span>Predicted crop</span>
                      <strong className="crop-capital">
                        {result.prediction?.crop || 'Unavailable'}
                      </strong>
                    </div>
                    <div>
                      <span>Model predicted probability</span>
                      <strong>
                        {typeof result.prediction?.crop_probability === 'number'
                          ? `${(result.prediction.crop_probability * 100).toFixed(1)}%`
                          : 'Unavailable'}
                      </strong>
                    </div>
                  </div>
                </section>

                <section className="content-card">
                  <div className="section-heading">
                    <h2>Feature contribution ranking</h2>
                    <p>
                      Features are ordered by the absolute size of their SHAP values.
                      Longer bars indicate a larger contribution magnitude.
                    </p>
                  </div>

                  {(result.prediction?.feature_contributions || []).length === 0 ? (
                    <p>No SHAP contributions were returned for this prediction.</p>
                  ) : (
                    <div className="explain-chart">
                      {result.prediction.feature_contributions.map((feature) => {
                        const value = Number(feature.shap_value) || 0
                        const allFeatures =
                          result.prediction.feature_contributions
                        const maxMagnitude = Math.max(
                          ...allFeatures.map((item) =>
                            Math.abs(Number(item.shap_value) || 0)
                          ),
                          0.000001
                        )
                        const barWidth =
                          (Math.abs(value) / maxMagnitude) * 100

                        return (
                          <article className="explain-feature" key={feature.feature}>
                            <div className="explain-feature-heading">
                              <div>
                                <strong>{feature.label}</strong>
                                <span>Input value: {feature.input_value}</span>
                              </div>
                              <strong className={value < 0 ? 'negative' : 'positive'}>
                                {value > 0 ? '+' : ''}{value.toFixed(6)}
                              </strong>
                            </div>

                            <div className="shap-track">
                              <div
                                className={`shap-bar ${value < 0 ? 'negative-bar' : ''
                                  }`}
                                style={{ width: `${barWidth}%` }}
                              />
                            </div>

                            <p className={value < 0 ? 'explain-negative-text' : 'explain-positive-text'}>
                              {value > 0
                                ? `Supports the model's ${result.prediction?.crop} prediction`
                                : value < 0
                                  ? `Pushes the model away from its ${result.prediction?.crop} prediction`
                                  : 'Has a zero contribution for this explanation'}
                            </p>
                          </article>
                        )
                      })}
                    </div>
                  )}
                </section>

                <section className="content-card">
                  <h2>How to understand this explanation</h2>
                  <div className="explain-legend">
                    <div>
                      <span className="legend-dot positive-dot" />
                      <div>
                        <strong>Positive SHAP value</strong>
                        <p>
                          Pushes the model output toward the predicted crop.
                        </p>
                      </div>
                    </div>
                    <div>
                      <span className="legend-dot negative-dot" />
                      <div>
                        <strong>Negative SHAP value</strong>
                        <p>
                          Pushes the model output away from the predicted crop.
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="form-note">
                    SHAP values are not percentages. They explain the model's output,
                    not cause-and-effect relationships in the field. The predicted
                    probability is also not a guarantee of crop success.
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => setActivePage('Crop Recommendation')}
                  >
                    Try another field →
                  </button>
                </section>
              </>
            )}
          </section>
        )}


        {activePage === 'Fertilizer Schedule' && (
          <FertilizerSchedule cycleId={activeCycleId} />
        )}

        {!['Dashboard', 'Crop Recommendation', 'Explainable AI'].includes(activePage) && (
          <section className="content-card module-placeholder">
            <h2>{activePage}</h2>
            <p>This module will be connected to its backend next.</p>
            <button className="primary-button" onClick={() => setActivePage('Dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
