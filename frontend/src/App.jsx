
import { useCallback, useEffect, useState } from 'react'
import './App.css'

const iconPaths = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  sprout: <><path d="M7 20h10" /><path d="M10 20c0-5.2 1.4-8.7 7-12-1.3 5.5-3.8 8.9-7 12Z" /><path d="M10 16C6.6 15.8 4.4 14 3 10c4.2.1 6.5 2.1 7 6Z" /></>,
  chart: <><path d="M4 19V5" /><path d="M4 19h16" /><path d="m7 15 4-4 3 2 5-6" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18" /></>,
  drop: <path d="M12 3s6 6.1 6 10a6 6 0 0 1-12 0c0-3.9 6-10 6-10Z" />,
  store: <><path d="M4 10v10h16V10" /><path d="M3 10 5 4h14l2 6" /><path d="M3 10c.7 1.4 2 2 3.5 2S9.3 11.4 10 10c.7 1.4 2 2 3.5 2S16.3 11.4 17 10c.7 1.4 2 2 4 0" /><path d="M9 20v-5h6v5" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  leaf: <><path d="M20 4C10.5 4 5 8.4 5 15c0 1.6.6 3.2 1.6 4.4C11 19.3 17.4 15.2 20 4Z" /><path d="M4 20c3.8-4 7.8-6.8 12-8.8" /></>,
  flask: <><path d="M9 3h6" /><path d="M10 3v6l-5.5 9.2A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.8L14 9V3" /><path d="M8 16h8" /></>,
  location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  logout: <><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" /><path d="M14 16l4-4-4-4M18 12H9" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  refresh: <><path d="M20 11a8.1 8.1 0 0 0-14.6-3L3 11" /><path d="M3 5v6h6" /><path d="M4 13a8.1 8.1 0 0 0 14.6 3L21 13" /><path d="M21 19v-6h-6" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.8-4 3.4-6 8-6s7.2 2 8 6" /></>,
  package: <><path d="m4 7 8-4 8 4v10l-8 4-8-4Z" /><path d="m4 7 8 4 8-4M12 11v10" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  edit: <><path d="m14.5 5.5 4 4" /><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z" /></>,
  trash: <><path d="M4 7h16M10 11v5M14 11v5M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
  phone: <path d="M6.6 2.8 9.1 2c.8-.3 1.6.1 1.9.9l1.1 3c.3.7 0 1.5-.6 1.9l-1.5.9a13.1 13.1 0 0 0 5.3 5.3l.9-1.5c.4-.6 1.2-.9 1.9-.6l3 1.1c.8.3 1.2 1.1.9 1.9l-.8 2.5c-.3.9-1.2 1.5-2.1 1.4C9.6 18.3 5.7 14.4 5.2 6.9c-.1-.9.5-1.8 1.4-2.1Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  camera: <><path d="M4 8h3l1.4-2h7.2L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3.5" /></>,
  upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M5 20h14" /></>,
  shield: <><path d="M12 3 5 6v5c0 4.7 3 8.6 7 10 4-1.4 7-5.3 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
}

function Icon({ name, size = 20, stroke = 1.8 }) {
  return <svg className={`icon icon-${name}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>
}

function imageFromDriveLink(value) {
  const source = typeof value === 'string' ? value.trim() : ''
  if (!source) return ''
  try {
    const url = new URL(source)
    const isDrive = /(^|\.)drive\.google\.com$/i.test(url.hostname) || /(^|\.)docs\.google\.com$/i.test(url.hostname)
    if (!isDrive) return source
    const fileId = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || url.searchParams.get('id')
    return fileId ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1000` : source
  } catch { return '' }
}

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
  field_id: '',
  planting_date: new Date().toISOString().slice(0, 10),
  expected_harvest_date: '',
}

const farmerMenu = [
  { label: 'Dashboard', icon: 'grid' },
  { label: 'My Fields', icon: 'location' },
  { label: 'Crop Recommendation', icon: 'sprout' },
  { label: 'Detect Disease', icon: 'camera' },
  { label: 'Explainable AI', icon: 'chart' },
  { label: 'Fertilizer Schedule', icon: 'calendar' },
  { label: 'Marketplace', icon: 'store' },
]

const buyerMenu = [
  { label: 'Dashboard', icon: 'grid' },
  { label: 'Marketplace', icon: 'store' },
  { label: 'My Purchases', icon: 'package' },
]

function FieldSection({ icon, title, detail, children, className = '' }) {
  return (
    <section className={`field-section ${className}`}>
      <div className="field-section-heading">
        <span className="field-section-icon"><Icon name={icon} size={18} /></span>
        <div><h3>{title}</h3>{detail && <p>{detail}</p>}</div>
      </div>
      <div className="form-grid">{children}</div>
    </section>
  )
}

function FarmFields({ onOpenField }) {
  const [fields, setFields] = useState([])
  const [form, setForm] = useState({ name: '', location: '', area_acres: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [error, setError] = useState('')

  const loadFields = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/fields/')
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not load your fields.')
      setFields(data.fields || [])
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetch('/api/fields/')
      .then((response) => response.json().then((data) => ({ response, data })))
      .then(({ response, data }) => {
        if (!response.ok) throw new Error(data.error || 'Could not load your fields.')
        setFields(data.fields || [])
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function addField(event) {
    event.preventDefault()
    setSaving(true); setError('')
    try {
      const response = await fetch('/api/fields/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not save this field.')
      setFields((current) => [...current, data.field].sort((a, b) => a.name.localeCompare(b.name)))
      setForm({ name: '', location: '', area_acres: '' })
      setFormOpen(false)
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }

  return <section className="page-stack fields-page fields-clean-page">
    <header className="fields-clean-header"><button className="add-field-button" onClick={() => { setError(''); setFormOpen(true) }}><Icon name="plus" size={18} /> Add field</button></header>
    {formOpen && <form className="content-card add-field-card fields-add-form" onSubmit={addField}>
        <div className="fields-add-heading"><h3>Add field</h3><button type="button" aria-label="Close add field form" onClick={() => setFormOpen(false)}><Icon name="close" size={18} /></button></div>
        <label className="field"><span>Field name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Example: North field" /></label>
        <label className="field"><span>Location</span><input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
        <label className="field"><span>Area (acres)</span><input type="number" step="0.01" min="0.01" value={form.area_acres} onChange={(event) => setForm({ ...form, area_acres: event.target.value })} /></label>
        {error && <div className="error-message">{error}</div>}
        <button className="primary-button" disabled={saving}>{saving ? 'Saving field…' : <><Icon name="plus" size={17} /> Add field</>}</button>
      </form>}
    <section className="fields-list fields-clean-list"><div className="fields-list-heading"><button className="icon-text-button" aria-label="Refresh fields" onClick={loadFields} disabled={loading}><Icon name="refresh" size={16} /></button></div>
      {loading ? <div className="inline-empty"><span><Icon name="refresh" size={22} /></span><div><strong>Loading…</strong></div></div> : fields.length === 0 ? <div className="inline-empty"><span><Icon name="location" size={22} /></span><div><strong>No fields yet</strong></div></div> : <div className="field-card-grid">{fields.map((field) => <button type="button" className="farm-field-card" key={field.id} onClick={() => onOpenField(field.id)}><span><Icon name="location" size={21} /></span><div><h3>{field.name}</h3>{field.location && <p>{field.location}</p>}{field.area_acres && <small>{field.area_acres} acres</small>}</div><Icon className="field-card-arrow" name="arrow" size={17} /></button>)}</div>}
    </section>
  </section>
}

function CropRecommendation({ onResult }) {
  const [form, setForm] = useState(initialForm)
  const [fields, setFields] = useState([])
  const [fieldsError, setFieldsError] = useState('')
  const [loading, setLoading] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [reportMessage, setReportMessage] = useState('')
  const [reportError, setReportError] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/fields/').then((response) => response.json().then((data) => ({ response, data }))).then(({ response, data }) => {
      if (!response.ok) throw new Error(data.error || 'Could not load fields.')
      setFields(data.fields || [])
    }).catch((err) => setFieldsError(err.message))
  }, [])

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function uploadSoilReport(event) {
    const report = event.target.files?.[0]
    if (!report) return
    setReportLoading(true); setReportError(''); setReportMessage('')
    try {
      const body = new FormData(); body.append('report', report)
      const response = await fetch('/api/soil-report/extract/', { method: 'POST', body })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'We could not read this report.')
      setForm((current) => ({ ...current, ...data.values }))
      setReportMessage(data.message || 'Soil values added to the form. Please review them.')
    } catch (err) { setReportError(err.message) } finally { setReportLoading(false); event.target.value = '' }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.field_id) { setError('Choose a saved field before generating a crop recommendation.'); return }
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
    } catch (err) { setError(err.message) } finally {
      setLoading(false)
    }
  }

  const nutrientFields = [
    ['nitrogen', 'Nitrogen (N)', 'mg/kg'],
    ['phosphorus', 'Phosphorus (P)', 'mg/kg'],
    ['potassium', 'Potassium (K)', 'mg/kg'],
  ]
  const weatherFields = [
    ['temperature', 'Temperature', '°C'],
    ['humidity', 'Humidity', '%'],
    ['rainfall', 'Rainfall', 'mm'],
  ]
  const soilFields = [
    ['ph', 'Soil pH', 'pH'],
    ['moisture', 'Soil moisture', '%'],
    ['carbon', 'Carbon', '%'],
  ]

  function NumberField([name, label, unit]) {
    return <label className="field" key={name}>
      <span>{label}</span>
      <div className="input-with-unit">
        <input type="number" name={name} value={form[name]} onChange={updateField} step="any" required />
        <small>{unit}</small>
      </div>
    </label>
  }

  return (
    <div className="page-stack crop-recommendation-page">
      <section className="content-card crop-form-card">
        <div className="crop-form-header"><h2>Crop recommendation</h2></div>

        <form onSubmit={handleSubmit}>
          <div className="recommendation-form">
            <FieldSection icon="upload" title="Soil report" className="crop-section-report">
              <label className={`soil-report-upload ${reportLoading ? 'is-loading' : ''}`}><input type="file" accept="application/pdf,.pdf" onChange={uploadSoilReport} disabled={reportLoading} /><Icon name={reportLoading ? 'refresh' : 'upload'} size={23} /><strong>{reportLoading ? 'Reading report…' : 'Upload soil-test PDF'}</strong></label>
              {reportError && <div className="error-message">{reportError}</div>}
              {reportMessage && <div className="success-message">{reportMessage}</div>}
            </FieldSection>
            <FieldSection icon="location" title="Field" className="crop-section-field">
              <label className="field"><span>Field</span><select name="field_id" value={form.field_id} onChange={updateField} required disabled={!fields.length}>{fields.length === 0 ? <option value="">No saved fields yet</option> : <><option value="">Choose a field</option>{fields.map((field) => <option value={field.id} key={field.id}>{field.name}{field.location ? ` — ${field.location}` : ''}</option>)}</>}</select></label>
              {fieldsError && <div className="error-message">{fieldsError}</div>}
            </FieldSection>
            <FieldSection icon="flask" title="Nutrients" className="crop-section-nutrients">
              {nutrientFields.map(NumberField)}
            </FieldSection>
            <FieldSection icon="drop" title="Weather" className="crop-section-weather">
              {weatherFields.map(NumberField)}
            </FieldSection>
            <FieldSection icon="leaf" title="Soil" className="crop-section-soil">
              {soilFields.map(NumberField)}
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
            </FieldSection>

            <FieldSection icon="calendar" title="Dates" className="crop-section-dates">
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
            </FieldSection>
          </div>

          <div className="form-footer">
            {error && <div className="error-message">{error}</div>}

            <button className="primary-button" type="submit" disabled={loading}>
              <Icon name={loading ? 'refresh' : 'sprout'} size={17} />
              {loading ? 'Analyzing field data…' : 'Generate recommendation'}
              {!loading && <Icon name="arrow" size={17} />}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function FertilizerSchedule({ selectedFieldId }) {
  const [cycles, setCycles] = useState([])
  const [fields, setFields] = useState([])
  const [fieldFilter, setFieldFilter] = useState(() => selectedFieldId ? String(selectedFieldId) : 'all')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [success, setSuccess] = useState('')
  const [readingsOpen, setReadingsOpen] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [reportMessage, setReportMessage] = useState('')
  const [reportError, setReportError] = useState('')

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




  const loadCycles = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [cyclesResponse, fieldsResponse] = await Promise.all([fetch('/api/crop-cycles/'), fetch('/api/fields/')])
      const cyclesData = await cyclesResponse.json()
      const fieldsData = await fieldsResponse.json()
      if (!cyclesResponse.ok) {
        throw new Error(cyclesData.error || 'Could not load crop cycles.')
      }
      setCycles(cyclesData.crop_cycles || [])
      if (fieldsResponse.ok) setFields(fieldsData.fields || [])
    } catch (err) {
      setCycles([])
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])




  // Load crop cycles when the page opens.
  // The button below allows refreshing the list.
  useEffect(() => {
    const loadTimer = window.setTimeout(() => { loadCycles() }, 0)
    return () => window.clearTimeout(loadTimer)
  }, [loadCycles])

  function updateField(event) {
    setFieldData({
      ...fieldData,
      [event.target.name]: event.target.value,
    })
  }

  async function uploadSoilReport(event) {
    const report = event.target.files?.[0]
    if (!report) return
    setReportLoading(true); setReportMessage(''); setReportError('')
    try {
      const body = new FormData(); body.append('report', report)
      const response = await fetch('/api/soil-report/extract/', { method: 'POST', body })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'We could not read this report.')
      const values = { ...data.values }
      if (values.phosphorus != null) { values.phosphorous = values.phosphorus; delete values.phosphorus }
      setFieldData((current) => ({ ...current, ...values }))
      setReportMessage(data.message || 'Readings added.')
    } catch (err) { setReportError(err.message) } finally { setReportLoading(false); event.target.value = '' }
  }

  const activeCycles = cycles.filter((cycle) => cycle.status === 'ACTIVE')
  const visibleCycles = activeCycles.filter((cycle) => {
    if (fieldFilter === 'all') return true
    if (fieldFilter === 'unassigned') return !cycle.field
    return String(cycle.field?.id) === fieldFilter
  })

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

  async function completeCycle(cycle) {
    setBusyId(`cycle-${cycle.id}`)
    setError(''); setSuccess('')
    try {
      const response = await fetch(`/api/crop-cycles/${cycle.id}/status/`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'COMPLETED' }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not complete this crop cycle.')
      setSuccess(`${cycle.field?.name || 'This field'} is ready for its next crop plan.`)
      await loadCycles()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }



  return (
    <div className="page-stack fertilizer-page">
      <section className="content-card fertilizer-schedule-card">
        <div className="fertilizer-header"><h2>Fertilizer schedule</h2><div className="fertilizer-header-actions"><button className="secondary-button readings-button" type="button" onClick={() => { setReportError(''); setReportMessage(''); setReadingsOpen(true) }}><Icon name="flask" size={16} /> Update readings</button><button
            className="secondary-button"
            type="button"
            onClick={loadCycles}
            disabled={loading}
          >
            <Icon name="refresh" size={16} /> {loading ? 'Refreshing…' : 'Refresh'}
          </button></div></div>

        <div className="schedule-field-filter"><select aria-label="Choose field" value={fieldFilter} onChange={(event) => setFieldFilter(event.target.value)}><option value="all">All fields</option>{fields.map((field) => <option value={field.id} key={field.id}>{field.name}{field.location ? ` — ${field.location}` : ''}</option>)}{cycles.some((cycle) => !cycle.field) && <option value="unassigned">Not assigned to a field</option>}</select></div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {!loading && visibleCycles.length === 0 && !error && (
          <div className="inline-empty"><span><Icon name="calendar" size={22} /></span><div><strong>{activeCycles.length ? 'No active crop in this field' : 'No fertilizer schedule yet'}</strong></div></div>
        )}

        {visibleCycles.map((cycle) => (
          <div key={cycle.id} className="cycle-block">
            <div className="cycle-heading">
              <div>
                <h3>{cycle.crop}</h3>
                <p>
                  {cycle.field?.name ? `${cycle.field.name} · ` : ''}
                  Planting: {cycle.planting_date}
                  {' · '}
                  Harvest: {cycle.expected_harvest_date || 'Not specified'}
                </p>
              </div>
              <div className="cycle-heading-actions"><button className="secondary-button complete-cycle-button" type="button" disabled={busyId === `cycle-${cycle.id}`} onClick={() => completeCycle(cycle)}>{busyId === `cycle-${cycle.id}` ? 'Completing…' : 'Complete crop cycle'}</button><span className="status-pill">{cycle.status}</span></div>
            </div>

            <div className="application-list">
              {(cycle.fertilizer_applications || []).map((application) => {
                const isBusy = busyId === application.id

                return (
                  <article className="application-card" key={application.id}>
                    <div className="application-heading">
                      <div><h4>{application.stage}</h4></div>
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

      {readingsOpen && <div className="fertilizer-modal-backdrop" role="presentation" onMouseDown={() => setReadingsOpen(false)}><form className="fertilizer-modal" onSubmit={(event) => { event.preventDefault(); setReadingsOpen(false) }} role="dialog" aria-modal="true" aria-labelledby="field-readings-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="fertilizer-modal-heading"><h2 id="field-readings-title">Field readings</h2><button type="button" aria-label="Close field readings" onClick={() => setReadingsOpen(false)}><Icon name="close" size={20} /></button></div>
        <label className={`soil-report-upload ${reportLoading ? 'is-loading' : ''}`}><input type="file" accept="application/pdf,.pdf" onChange={uploadSoilReport} disabled={reportLoading} /><Icon name={reportLoading ? 'refresh' : 'upload'} size={23} /><strong>{reportLoading ? 'Reading report…' : 'Upload soil-test PDF'}</strong></label>
        {reportError && <div className="error-message">{reportError}</div>}
        {reportMessage && <div className="success-message">{reportMessage}</div>}
        <div className="fertilizer-readings-form">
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
        <button className="primary-button" type="submit">Use readings <Icon name="check" size={17} /></button>
      </form></div>}
    </div>
  )
}


function DiseaseDetection() {
  const [photos, setPhotos] = useState([])
  const [previews, setPreviews] = useState([])
  const [imageUrl, setImageUrl] = useState('')
  const [crop, setCrop] = useState('other')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const cropOptions = [
    ['other', 'Other crop / I am not sure'],
    ['tomato', 'Tomato'], ['capsicum', 'Capsicum / chilli'], ['potato', 'Potato'],
    ['grape', 'Grape'], ['maize', 'Maize / corn'], ['apple', 'Apple'], ['cherry', 'Cherry'],
    ['peach', 'Peach'], ['strawberry', 'Strawberry'], ['soybean', 'Soybean'], ['squash', 'Squash'],
  ]

  function selectPhoto(event) {
    const files = Array.from(event.target.files || []).slice(0, 5)
    if (!files.length) return
    setPhotos(files); setPreviews(files.map((file) => URL.createObjectURL(file))); setError(''); setResult(null)
  }

  async function diagnose() {
    if (!photos.length && !imageUrl.trim()) { setError('Add a leaf photo or a public Google Drive image link.'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      const data = new FormData(); data.append('crop', crop); photos.forEach((photo) => data.append('images', photo)); if (imageUrl.trim()) data.append('image_url', imageUrl.trim())
      const response = await fetch('/api/disease/diagnose/', { method: 'POST', body: data })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || 'We could not check this leaf photo.')
      setResult(payload)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return <div className="page-stack disease-page disease-clean-page">
    <section className="content-card disease-workspace disease-clean-card">
      <div className="disease-clean-header"><h2>Leaf disease check</h2></div>
      <label className="disease-crop-picker"><span>Crop</span><select value={crop} onChange={(event) => { setCrop(event.target.value); setResult(null) }}>{cropOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
      <div className="disease-upload-options"><label className={`photo-dropzone ${previews.length ? 'has-photo' : ''}`}>{previews.length ? <div className="leaf-preview-grid">{previews.map((preview, index) => <img src={preview} alt={`Leaf ${index + 1} selected for disease check`} key={preview} />)}</div> : <><Icon name="upload" size={34} /><strong>Choose leaf photos</strong></>}<input type="file" multiple accept="image/*" capture="environment" onChange={selectPhoto} /></label><div className="disease-url-source"><span>Or use a Google Drive image</span><input type="url" value={imageUrl} onChange={(event) => { setImageUrl(event.target.value); setError(''); setResult(null) }} placeholder="Paste public Google Drive link" /><small>Set sharing to “Anyone with the link”.</small></div></div>
      <button className="primary-button disease-check-button" type="button" onClick={diagnose} disabled={loading}>{loading ? 'Checking…' : 'Check photos'} <Icon name="arrow" size={17} /></button>
      {error && <div className="error-message disease-error">{error}</div>}
      {result?.checks && <div className="disease-results">{result.checks.map((check, index) => <section className="disease-result" key={`${check.filename}-${index}`}><div className="disease-result-heading"><span><Icon name="shield" size={23} /></span><div><p>Disease found</p><h3>{check.disease}</h3></div><small>{check.confidence}% match</small></div><div className="disease-detail-grid"><div><strong>Likely cause</strong><p>{check.cause || check.advice}</p></div><div><strong>What to do now</strong><ul>{(check.remedies || [check.advice]).map((remedy) => <li key={remedy}>{remedy}</li>)}</ul></div></div>{check.needs_confirmation && <p className="disease-confirmation">Take another close photo before making any treatment decision.</p>}</section>)}<p className="disease-disclaimer">{result.disclaimer}</p></div>}
    </section>
  </div>
}


function AuthScreen({ onAuthenticated }) {
  const [screen, setScreen] = useState('landing')
  const [mode, setMode] = useState('register')
  const [role, setRole] = useState('farmer')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`/api/auth/${mode}/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'register' ? { ...form, role } : { email: form.email, password: form.password }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to continue.')
      onAuthenticated(data.user)
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  function openRegistration(nextRole) {
    setRole(nextRole); setMode('register'); setError(''); setScreen('form')
  }

  if (screen === 'landing') return <main className="landing-shell">
    <header className="landing-nav"><button type="button" className="landing-brand" onClick={() => setScreen('landing')}><span><Icon name="sprout" size={24} /></span><strong>AgriSense AI</strong></button><button type="button" className="landing-signin" onClick={() => { setMode('login'); setError(''); setScreen('form') }}>Sign in</button></header>
    <section className="landing-hero">
      <div className="landing-copy"><p className="landing-kicker">AGRICULTURAL DECISION SUPPORT SYSTEM</p><h1><strong>AgriSense AI</strong><span>for better farm decisions.</span></h1><p>Plan crops, understand field data, check leaf health, and connect directly with buyers.</p><div className="landing-actions"><button className="primary-button" onClick={() => openRegistration('farmer')}><Icon name="sprout" size={18} /> Sign up as farmer <Icon name="arrow" size={17} /></button><button className="secondary-button" onClick={() => openRegistration('buyer')}><Icon name="store" size={18} /> Sign up as buyer</button></div></div>
      <aside className="landing-visual" aria-label="AgriSense features"><span className="landing-visual-icon"><Icon name="sprout" size={46} /></span><h2>One simple workspace</h2><div><span><Icon name="chart" size={18} /> Crop guidance</span><span><Icon name="camera" size={18} /> Leaf check</span><span><Icon name="store" size={18} /> Marketplace</span></div></aside>
    </section>
  </main>

  return <main className="auth-form-shell">
    <header className="auth-form-header"><button type="button" className="landing-brand" onClick={() => setScreen('landing')}><span><Icon name="sprout" size={23} /></span><strong>AgriSense AI</strong></button><button type="button" className="back-to-landing" onClick={() => setScreen('landing')}>Back</button></header>
    <section className="auth-panel">
      <div className="auth-card">
        <span className="auth-card-icon"><Icon name={mode === 'register' ? (role === 'farmer' ? 'sprout' : 'store') : 'user'} size={23} /></span>
        <h2>{mode === 'register' ? `Create ${role} account` : 'Welcome back'}</h2><p className="auth-subtitle">{mode === 'register' ? 'Fill in your details to get started.' : 'Sign in to continue.'}</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" /></label>}
          <label>Email address<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          <label>Password<input type="password" minLength="8" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></label>
          {error && <div className="error-message">{error}</div>}
          <button className="primary-button" disabled={loading}>{loading ? 'Please wait…' : mode === 'register' ? `Create ${role} account` : 'Sign in'} <Icon name="arrow" size={17} /></button>
        </form>
        <p className="auth-switch">{mode === 'register' ? 'Already have an account?' : 'New to AgriSense?'} <button type="button" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setError('') }}>{mode === 'register' ? 'Sign in' : 'Create an account'}</button></p>
      </div>
    </section>
  </main>
}

function Marketplace({ account }) {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingListing, setEditingListing] = useState(null)
  const [quantities, setQuantities] = useState({})
  const [form, setForm] = useState({ title: '', crop: '', quantity: '', unit: 'kg', price_per_unit: '', location: '', image_url: '', contact_phone: '', description: '' })

  const mine = account.role === 'farmer'
  const loadListings = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true)
    try {
      const response = await fetch(`/api/marketplace/listings/${mine ? '?mine=1' : ''}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not load marketplace listings.')
      setListings(data.listings || [])
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }, [mine])
  useEffect(() => {
    const loadTimer = window.setTimeout(() => { loadListings() }, 0)
    const refreshTimer = window.setInterval(() => loadListings(true), 20000)
    const refreshOnFocus = () => loadListings(true)
    window.addEventListener('focus', refreshOnFocus)
    return () => { window.clearTimeout(loadTimer); window.clearInterval(refreshTimer); window.removeEventListener('focus', refreshOnFocus) }
  }, [loadListings])

  function blankListingForm() {
    return { title: '', crop: '', quantity: '', unit: 'kg', price_per_unit: '', location: '', image_url: '', contact_phone: '', description: '' }
  }
  function openCreateForm() {
    setError(''); setNotice(''); setEditingListing(null); setForm(blankListingForm()); setFormOpen(true)
  }
  function openEditForm(listing) {
    setError(''); setNotice(''); setEditingListing(listing)
    setForm({ title: listing.title, crop: listing.crop, quantity: String(listing.quantity), unit: listing.unit, price_per_unit: String(listing.price_per_unit), location: listing.location || '', image_url: listing.image_url || '', contact_phone: listing.farmer_contact?.phone || '', description: listing.description || '' })
    setFormOpen(true)
  }
  async function saveListing(event) {
    event.preventDefault(); setError(''); setNotice('')
    try {
      const url = editingListing ? `/api/marketplace/listings/${editingListing.id}/` : '/api/marketplace/listings/'
      const response = await fetch(url, { method: editingListing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not save the listing.')
      setForm(blankListingForm())
      setNotice(editingListing ? 'Product listing updated.' : 'Your listing is now live in the marketplace.')
      setEditingListing(null)
      setFormOpen(false)
      loadListings()
    } catch (err) { setError(err.message) }
  }
  async function deleteListing(listing) {
    if (!window.confirm(`Remove ${listing.title} from the marketplace?`)) return
    setError(''); setNotice('')
    try {
      const response = await fetch(`/api/marketplace/listings/${listing.id}/`, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not remove the listing.')
      setListings((current) => current.filter((item) => item.id !== listing.id))
      setNotice(data.message || 'Product removed from the marketplace.')
    } catch (err) { setError(err.message) }
  }
  async function purchase(listing) {
    const quantity = Number(quantities[listing.id] || 1)
    setError(''); setNotice('')
    try {
      const response = await fetch(`/api/marketplace/listings/${listing.id}/purchase/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quantity }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Purchase could not be completed.')
      setNotice(`Purchase confirmed for ${quantity} ${listing.unit} of ${listing.title}.`)
      loadListings()
    } catch (err) { setError(err.message) }
  }

  return <div className="page-stack market-page">
    <section className="market-toolbar"><h2>{mine ? 'Your products' : 'Farm products'}</h2><div>{mine && <button className="buyer-market-button" onClick={openCreateForm}><Icon name="plus" size={18} /> Add product</button>}<button className="secondary-button" onClick={() => loadListings()}><Icon name="refresh" size={16} /> Refresh</button></div></section>
    {mine && formOpen && <div className="market-modal-backdrop" role="presentation" onMouseDown={() => setFormOpen(false)}><section className="market-modal" role="dialog" aria-modal="true" aria-labelledby="add-product-title" onMouseDown={(event) => event.stopPropagation()}>
      <div className="market-modal-heading"><div><h2 id="add-product-title">{editingListing ? 'Edit product' : 'Add product'}</h2></div><button type="button" className="market-modal-close" aria-label="Close product form" onClick={() => setFormOpen(false)}><Icon name="close" size={20} /></button></div>
      <form onSubmit={saveListing} className="market-form">
        <label>Listing title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Premium basmati rice" /></label>
        <label>Crop / product<input required value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} placeholder="Rice" /></label>
        <label>Available quantity<input required type="number" min={editingListing ? '0' : '0.01'} step="0.01" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="500" /></label>
        <label>Unit<select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}><option>kg</option><option>quintal</option><option>tonne</option><option>crate</option></select></label>
        <label>Price per unit (₹)<input required type="number" min="0.01" step="0.01" value={form.price_per_unit} onChange={(e) => setForm({ ...form, price_per_unit: e.target.value })} placeholder="42" /></label>
        <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City or district" /></label>
        <label>Buyer contact phone<input required type="tel" value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} placeholder="+91 98765 43210" /></label>
        <label className="market-image-link">Google Drive image link<input type="url" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://drive.google.com/file/d/.../view" /><small>Set sharing to “Anyone with the link” so buyers can see the image.</small></label>
        <label className="market-description">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Share quality, harvest date, or packing details." /></label>
        {error && <div className="error-message">{error}</div>}
        <button className="primary-button">{editingListing ? <Icon name="edit" size={17} /> : <Icon name="plus" size={17} />}{editingListing ? ' Save changes' : ' Publish listing'}</button>
      </form>
    </section></div>}
    <section className="market-listing-section">
      {error && <div className="error-message">{error}</div>}{notice && <div className="success-message">{notice}</div>}
      {loading ? <div className="market-loading">Loading marketplace…</div> : listings.length === 0 ? <div className="inline-empty"><span><Icon name="package" size={22} /></span><div><strong>{mine ? 'No listings yet' : 'No produce is listed yet'}</strong><p>{mine ? 'Publish your first item above to make it visible to buyers.' : 'Check back soon for fresh products from farmers.'}</p></div></div> : <div className="listing-grid">{listings.map((listing) => <article className="listing-card" key={listing.id}>
        <div className="listing-card-top">{imageFromDriveLink(listing.image_url) ? <img src={imageFromDriveLink(listing.image_url)} alt={listing.title} /> : <span className="listing-icon"><Icon name="leaf" size={23} /></span>}<span className={`listing-status ${listing.status.toLowerCase()}`}>{listing.status.replace('_', ' ')}</span></div>
        <p className="listing-crop">{listing.crop}</p><h3>{listing.title}</h3><p className="listing-location"><Icon name="location" size={14} /> {listing.location || 'Location shared after order'}</p>{listing.description && <p className="listing-description">{listing.description}</p>}
        <div className="listing-data"><div><span>Available</span><strong>{listing.quantity} {listing.unit}</strong></div><div><span>Price</span><strong>₹{listing.price_per_unit}<small> / {listing.unit}</small></strong></div></div>
        {mine ? <div className="listing-owner-actions"><p className="listing-note">Visible to marketplace buyers</p><div><button className="listing-action-button" onClick={() => openEditForm(listing)}><Icon name="edit" size={15} /> Edit</button><button className="listing-action-button danger" onClick={() => deleteListing(listing)}><Icon name="trash" size={15} /> Delete</button></div></div> : <><div className="seller-contact"><div><span>Sold by</span><strong><Icon name="user" size={14} /> {listing.farmer}</strong></div><div className="seller-contact-actions"><a href={`mailto:${listing.farmer_contact?.email}`} aria-label={`Email ${listing.farmer}`}><Icon name="mail" size={15} /> Email</a>{listing.farmer_contact?.phone && <a href={`tel:${listing.farmer_contact.phone}`} aria-label={`Call ${listing.farmer}`}><Icon name="phone" size={15} /> {listing.farmer_contact.phone}</a>}</div></div><div className="buy-controls"><input aria-label={`Quantity for ${listing.title}`} type="number" min="0.01" max={listing.quantity} step="0.01" value={quantities[listing.id] || 1} onChange={(e) => setQuantities({ ...quantities, [listing.id]: e.target.value })} /><button className="primary-button" onClick={() => purchase(listing)}>Buy now <Icon name="arrow" size={16} /></button></div></>}</article>)}</div>}
    </section>
  </div>
}

function MarketOrders({ account }) {
  const [orders, setOrders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  useEffect(() => { fetch('/api/marketplace/orders/').then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); return data }).then((data) => setOrders(data.orders || [])).catch((err) => setError(err.message)).finally(() => setLoading(false)) }, [])
  const buyer = account.role === 'buyer'
  return <div className="page-stack purchases-page"><section className="content-card purchases-card"><div className="purchases-heading"><span><Icon name="package" size={21} /></span><h2>{buyer ? 'My purchases' : 'Sales orders'}</h2></div>{error && <div className="error-message">{error}</div>}{loading ? <div className="market-loading">Loading orders…</div> : orders.length === 0 ? <div className="inline-empty"><span><Icon name="package" size={22} /></span><div><strong>{buyer ? 'No purchases yet' : 'No sales orders yet'}</strong></div></div> : <div className="order-list">{orders.map((order) => <article className="order-row" key={order.id}><span className="order-icon"><Icon name="package" size={19} /></span><div><strong>{order.title}</strong><p>{order.quantity} {order.unit} · {buyer ? `Sold by ${order.farmer}` : `Buyer: ${order.buyer}`}</p></div><div><strong>₹{order.total}</strong><span className="status-pill">{order.status}</span></div></article>)}</div>}</section></div>
}

function ProfileEditor({ account, onClose, onSaved }) {
  const [form, setForm] = useState({ name: account.name || '', phone: account.phone || '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true); setError('')
    try {
      const response = await fetch('/api/auth/profile/', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not update your profile.')
      onSaved(data.user); onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return <div className="profile-dialog-backdrop" role="presentation" onMouseDown={onClose}>
    <section className="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
      <div className="profile-dialog-heading"><div><span><Icon name="user" size={21} /></span><div><h2 id="profile-dialog-title">My profile</h2><p>Keep your contact details up to date.</p></div></div><button type="button" className="profile-close" onClick={onClose} aria-label="Close profile"><Icon name="close" size={19} /></button></div>
      <form className="profile-form" onSubmit={saveProfile}>
        <label>Full name<input required maxLength="120" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label>Email address<input value={account.email} readOnly aria-readonly="true" /></label>
        <label>Phone number<input type="tel" maxLength="32" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 98765 43210" /></label>
        {error && <div className="error-message">{error}</div>}
        <button className="primary-button" disabled={saving}>{saving ? 'Saving…' : 'Save changes'} <Icon name="check" size={17} /></button>
      </form>
    </section>
  </div>
}



function App() {

  const [activePage, setActivePage] = useState('Dashboard')
  const [result, setResult] = useState(null)
  const [navOpen, setNavOpen] = useState(false)
  const [account, setAccount] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [selectedFieldId, setSelectedFieldId] = useState(
    () => sessionStorage.getItem('agrisense_selected_field_id') || ''
  )

  useEffect(() => {
    fetch('/api/auth/me/').then(async (response) => response.ok ? (await response.json()).user : null)
      .then(setAccount).catch(() => setAccount(null)).finally(() => setAuthLoading(false))
  }, [])

  async function signOut() {
    await fetch('/api/auth/logout/', { method: 'POST' })
    sessionStorage.removeItem('agrisense_active_cycle_id')
    sessionStorage.removeItem('agrisense_selected_field_id')
    setAccount(null); setResult(null); setActivePage('Dashboard')
  }

  if (authLoading) return <main className="app-loading"><span className="brand-icon"><Icon name="sprout" size={27} /></span><p>Loading your workspace…</p></main>
  if (!account) return <AuthScreen onAuthenticated={(user) => { setAccount(user); setActivePage('Dashboard') }} />

  const navigation = account.role === 'farmer' ? farmerMenu : buyerMenu
  const isFarmer = account.role === 'farmer'

  return (
    <div className="app-shell">
      <button className={`nav-backdrop ${navOpen ? 'open' : ''}`} aria-label="Close navigation" onClick={() => setNavOpen(false)} />
      <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-icon"><Icon name="sprout" size={25} /></span>
          <div>
            <h2>AgriSense AI</h2>
            <p>Smart Agriculture</p>
          </div>
          <button className="sidebar-close" aria-label="Close navigation" onClick={() => setNavOpen(false)}><Icon name="close" size={20} /></button>
        </div>

        <p className="menu-label">WORKSPACE</p>
        <nav>
          {navigation.map((item) => (
            <button
              key={item.label}
              className={`nav-item ${activePage === item.label ? 'active' : ''}`}
              onClick={() => { setActivePage(item.label); setNavOpen(false) }}
            >
              <span className="nav-icon"><Icon name={item.icon} size={19} /></span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          <span>{isFarmer ? 'Farmer workspace' : 'Buyer workspace'}</span>
          <button className="signout-button" onClick={signOut}><Icon name="logout" size={16} /> Sign out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" aria-label="Open navigation" onClick={() => setNavOpen(true)}><Icon name="menu" size={21} /></button>
          <div>
            <p className="eyebrow">AGRICULTURAL INTELLIGENCE</p>
            <h1>{activePage}</h1>
          </div>
          <div className="topbar-actions">
            <button className="notification-button" aria-label="Notifications"><Icon name="bell" size={19} /><i /></button>
            <button type="button" className="profile" onClick={() => setProfileOpen(true)} aria-label="Open profile settings">
            <div className="avatar">{account.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div>
            <div><strong>{account.name}</strong><p>{isFarmer ? 'Farmer workspace' : 'Buyer workspace'}</p></div>
            </button>
          </div>
        </header>

        {activePage === 'Dashboard' && isFarmer && (
          <section className="farmer-home page-stack">
            <section className="farmer-dashboard-header"><div><p className="welcome-tag">HELLO, {account.name.toUpperCase()}</p><h2>Farm dashboard</h2></div><button className="add-field-button" onClick={() => setActivePage('My Fields')}><Icon name="location" size={18} /> Add field</button></section>
            <section className="farmer-choice-grid">
              <button className="farmer-choice crop-choice" onClick={() => setActivePage('Crop Recommendation')}><span className="farmer-choice-icon"><Icon name="sprout" size={43} /></span><div><h3>Crop recommendation</h3><strong>Start <Icon name="arrow" size={17} /></strong></div></button>
              <button className="farmer-choice disease-choice" onClick={() => setActivePage('Detect Disease')}><span className="farmer-choice-icon"><Icon name="camera" size={43} /></span><div><h3>Leaf disease check</h3><strong>Check leaf <Icon name="arrow" size={17} /></strong></div></button>
            </section>
          </section>
        )}

        {activePage === 'Dashboard' && !isFarmer && (
          <section className="buyer-home page-stack">
            <section className="buyer-dashboard-header"><h2>Buy directly from farmers</h2><button className="buyer-market-button" onClick={() => setActivePage('Marketplace')}><Icon name="store" size={18} /> Marketplace</button></section>
            <section className="buyer-choice-grid">
              <button className="buyer-choice market-choice" onClick={() => setActivePage('Marketplace')}><span className="buyer-choice-icon"><Icon name="store" size={42} /></span><div><h3>Marketplace</h3><strong>Browse products <Icon name="arrow" size={17} /></strong></div></button>
              <button className="buyer-choice purchases-choice" onClick={() => setActivePage('My Purchases')}><span className="buyer-choice-icon"><Icon name="package" size={42} /></span><div><h3>My purchases</h3><strong>View orders <Icon name="arrow" size={17} /></strong></div></button>
            </section>
          </section>
        )}

        {activePage === 'Crop Recommendation' && (
          <CropRecommendation
            onResult={(data) => {
              setResult(data)

              const fieldId = data?.crop_cycle?.field?.id
              if (fieldId != null) {
                const value = String(fieldId)
                setSelectedFieldId(value)
                sessionStorage.setItem('agrisense_selected_field_id', value)
              }
              setActivePage('Explainable AI')
            }}
          />
        )}

        {activePage === 'My Fields' && isFarmer && <FarmFields onOpenField={(fieldId) => { const value = String(fieldId); setSelectedFieldId(value); sessionStorage.setItem('agrisense_selected_field_id', value); setActivePage('Fertilizer Schedule') }} />}

        {activePage === 'Detect Disease' && <DiseaseDetection />}


        {activePage === 'Explainable AI' && (
          <section className={`page-stack explain-page ${!result ? 'explain-page-empty' : ''}`}>
            {!result ? (
              <div className="content-card explain-empty">
                <div className="explain-icon"><Icon name="chart" size={34} /></div>
                <h2>Understand your crop result</h2>
                <p>Generate a crop recommendation to see the result and the main factors behind it.</p>
                <button
                  className="primary-button"
                  onClick={() => setActivePage('Crop Recommendation')}
                >
                  Generate crop recommendation <Icon name="arrow" size={17} />
                </button>
              </div>
            ) : (
              <>
                <section className="explain-hero">
                  <p className="welcome-tag">CROP RECOMMENDATION</p>
                  <h2>{result.prediction?.crop || 'Crop unavailable'}</h2>
                  <p>Based on the field details you provided.</p>
                  <div className="explain-summary">
                    <div>
                      <span>Recommended crop</span>
                      <strong className="crop-capital">
                        {result.prediction?.crop || 'Unavailable'}
                      </strong>
                    </div>
                    <div>
                      <span>Match confidence</span>
                      <strong>
                        {typeof result.prediction?.crop_probability === 'number'
                          ? `${Math.round(result.prediction.crop_probability * 100)}%`
                          : 'Unavailable'}
                      </strong>
                    </div>
                  </div>
                </section>

                <section className="content-card">
                  <div className="section-heading">
                    <h2>What influenced this result</h2>
                    <p>Taller bars show more influence. The score is shown below each factor.</p>
                  </div>

                  {(result.prediction?.feature_contributions || []).length === 0 ? (
                    <p>No SHAP contributions were returned for this prediction.</p>
                  ) : (
                    <>
                    <div className="explain-chart" role="list" aria-label="Factors influencing this crop recommendation">
                      {(() => {
                        const features = result.prediction.feature_contributions
                        const maxMagnitude = Math.max(...features.map((item) => Math.abs(Number(item.shap_value) || 0)), 0.000001)
                        return features.map((feature) => {
                          const value = Number(feature.shap_value) || 0
                          const height = Math.max(12, Math.round((Math.abs(value) / maxMagnitude) * 100))
                          const shortLabel = {
                            rainfall: 'Rain',
                            humidity: 'Hum.',
                            N: 'N',
                            P: 'P',
                            K: 'K',
                            temperature: 'Temp.',
                            ph: 'pH',
                          }[feature.feature] || feature.label
                          return (
                            <article className="explain-feature" role="listitem" key={feature.feature}>
                              <div className="explain-bar-area">
                                <div className={`explain-bar ${value < 0 ? 'is-negative' : ''}`} style={{ '--bar-height': `${height}%` }} />
                              </div>
                              <strong title={feature.label}>{shortLabel}</strong>
                              <span>{feature.input_value}</span>
                              <small className={value < 0 ? 'is-negative' : ''} aria-label={`Score ${value > 0 ? '+' : ''}${value.toFixed(3)}`}>{value > 0 ? '+' : ''}{value.toFixed(3)}</small>
                            </article>
                          )
                        })
                      })()}
                    </div>
                    {(() => {
                      const features = result.prediction.feature_contributions
                      const strongest = [...features].sort((a, b) => Math.abs(Number(b.shap_value) || 0) - Math.abs(Number(a.shap_value) || 0))[0]
                      const confidence = typeof result.prediction?.crop_probability === 'number'
                        ? `${Math.round(result.prediction.crop_probability * 100)}%`
                        : 'the highest match'
                      return (
                        <div className="prediction-summary">
                          <span><Icon name="chart" size={19} /></span>
                          <div>
                            <strong>Result summary</strong>
                            <p>{strongest?.label || 'Your field data'} had the strongest influence. {result.prediction?.crop || 'This crop'} is the top match with {confidence} confidence.</p>
                          </div>
                        </div>
                      )
                    })()}
                    </>
                  )}
                </section>

                <section className="content-card explain-actions">
                  <p>Your fertilizer schedule is ready in the Fertilizer Schedule section.</p>
                  <button
                    className="primary-button"
                    onClick={() => setActivePage('Crop Recommendation')}
                  >
                    Try another field <Icon name="arrow" size={17} />
                  </button>
                </section>
              </>
            )}
          </section>
        )}


        {activePage === 'Fertilizer Schedule' && (
          <FertilizerSchedule selectedFieldId={selectedFieldId} />
        )}

        {activePage === 'Marketplace' && <Marketplace account={account} />}
        {activePage === 'My Purchases' && <MarketOrders account={account} />}
      </main>
      {profileOpen && <ProfileEditor account={account} onClose={() => setProfileOpen(false)} onSaved={setAccount} />}
    </div>
  )
}

export default App
