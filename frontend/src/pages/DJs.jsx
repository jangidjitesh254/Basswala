import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../utils/api'

function DJModal({ dj, onClose, onSave }) {
  const isEdit = !!dj
  const [tab, setTab] = useState('info')
  const [form, setForm] = useState(isEdit ? {
    name: dj.name, description: dj.description, hourlyRate: dj.hourlyRate,
    minimumHours: dj.minimumHours, currency: dj.currency || 'INR',
    locationCity: dj.locationCity || '', locationState: dj.locationState || '',
    locationCountry: dj.locationCountry || 'India',
    latitude: dj.latitude || '', longitude: dj.longitude || '',
    genres: (dj.genres || []).join(', '), isAvailable: dj.isAvailable,
    ratingAverage: dj.ratingAverage || 0, ratingCount: dj.ratingCount || 0
  } : {
    name: '', description: '', hourlyRate: '', minimumHours: 2, currency: 'INR',
    locationCity: '', locationState: '', locationCountry: 'India',
    latitude: '', longitude: '', genres: '', isAvailable: true,
    userId: ''
  })
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const save = async () => {
    setLoading(true); setErr(''); setMsg('')
    const payload = {
      ...form,
      hourlyRate: parseFloat(form.hourlyRate),
      latitude: parseFloat(form.latitude),
      longitude: parseFloat(form.longitude),
      genres: form.genres.split(',').map(g => g.trim()).filter(Boolean)
    }
    const res = isEdit ? await api.updateDJ(dj.id, payload) : await api.createDJ(payload)
    if (res.success) { setMsg(isEdit ? 'DJ updated!' : 'DJ created!'); onSave(res.data) }
    else setErr(res.message || 'Error saving DJ')
    setLoading(false)
  }

  const f = field => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) })

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg animate-in">
        <h3>{isEdit ? 'Edit DJ — ' + dj.name : 'Add New DJ'}</h3>

        {isEdit && (
          <div className="tabs" style={{ marginBottom: 20 }}>
            {['info', 'location', 'ratings'].map(t => (
              <button key={t} className={'tab-btn ' + (tab === t ? 'active' : '')} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        )}

        {err && <div className="alert alert-error">{err}</div>}
        {msg && <div className="alert alert-success">{msg}</div>}

        {(tab === 'info' || !isEdit) && (
          <>
            {!isEdit && (
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label>Assign to User ID (optional)</label>
                <input className="input" placeholder="User ID to link this DJ profile to" {...f('userId')} />
              </div>
            )}
            <div className="form-grid">
              <div className="form-group"><label>DJ Name</label><input className="input" placeholder="DJ Rahul" {...f('name')} /></div>
              <div className="form-group"><label>Hourly Rate (INR)</label><input className="input" type="number" placeholder="2000" {...f('hourlyRate')} /></div>
              <div className="form-group"><label>Min Hours</label><input className="input" type="number" {...f('minimumHours')} /></div>
              <div className="form-group">
                <label>Currency</label>
                <select className="input" {...f('currency')}><option value="INR">INR</option><option value="USD">USD</option></select>
              </div>
              {isEdit && (
                <div className="form-group">
                  <label>Available</label>
                  <select className="input" value={form.isAvailable} onChange={e => setForm({ ...form, isAvailable: e.target.value === 'true' })}>
                    <option value="true">Yes</option><option value="false">No</option>
                  </select>
                </div>
              )}
            </div>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Description</label>
              <textarea className="input" rows={3} placeholder="Professional DJ with..." {...f('description')} />
            </div>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Genres (comma separated)</label>
              <input className="input" placeholder="Bollywood, EDM, Hip-Hop, Punjabi" {...f('genres')} />
            </div>
            {!isEdit && (
              <div className="form-grid">
                <div className="form-group"><label>City</label><input className="input" placeholder="Mumbai" {...f('locationCity')} /></div>
                <div className="form-group"><label>State</label><input className="input" placeholder="Maharashtra" {...f('locationState')} /></div>
                <div className="form-group"><label>Latitude</label><input className="input" type="number" step="any" placeholder="19.0760" {...f('latitude')} /></div>
                <div className="form-group"><label>Longitude</label><input className="input" type="number" step="any" placeholder="72.8777" {...f('longitude')} /></div>
              </div>
            )}
          </>
        )}

        {tab === 'location' && isEdit && (
          <div className="form-grid">
            <div className="form-group"><label>City</label><input className="input" {...f('locationCity')} /></div>
            <div className="form-group"><label>State</label><input className="input" {...f('locationState')} /></div>
            <div className="form-group"><label>Country</label><input className="input" {...f('locationCountry')} /></div>
            <div className="form-group"><label>Latitude</label><input className="input" type="number" step="any" {...f('latitude')} /></div>
            <div className="form-group"><label>Longitude</label><input className="input" type="number" step="any" {...f('longitude')} /></div>
          </div>
        )}

        {tab === 'ratings' && isEdit && (
          <div className="form-grid">
            <div className="form-group"><label>Rating Average (0-5)</label><input className="input" type="number" step="0.1" min="0" max="5" {...f('ratingAverage')} /></div>
            <div className="form-group"><label>Rating Count</label><input className="input" type="number" {...f('ratingCount')} /></div>
          </div>
        )}

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={loading}>{loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Create DJ'}</button>
        </div>
      </div>
    </div>
  )
}

export default function DJs() {
  const [djs, setDJs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editDJ, setEditDJ] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const navigate = useNavigate()

  const fetchDJs = async (p = page) => {
    setLoading(true)
    const params = new URLSearchParams({ page: p, limit: 15 })
    if (filter !== '') params.set('isAvailable', filter)
    if (search) params.set('search', search)
    const res = await api.getDJs('?' + params)
    if (res.success) { setDJs(res.data); setTotalPages(res.totalPages || 1) }
    setLoading(false)
  }

  useEffect(() => { fetchDJs() }, [page, filter])

  const handleToggle = async (id) => {
    const res = await api.toggleDJAvail(id)
    if (res.success) setDJs(djs.map(d => d.id === id ? { ...d, isAvailable: !d.isAvailable } : d))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this DJ and all related bookings?')) return
    const res = await api.deleteDJ(id)
    if (res.success) setDJs(djs.filter(d => d.id !== id))
  }

  const handleSave = (saved) => {
    if (editDJ) setDJs(djs.map(d => d.id === saved.id ? saved : d))
    else setDJs([saved, ...djs])
    setShowModal(false); setEditDJ(null)
  }

  return (
    <div className="page animate-in">
      <div className="page-header">
        <div className="page-header-left"><h2>DJs</h2><p>Manage all DJ profiles, availability, and data</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add DJ</button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <form onSubmit={e => { e.preventDefault(); setPage(1); fetchDJs(1) }} style={{ display: 'flex', gap: 8, flex: 1 }}>
          <input className="input" placeholder="Search DJ name..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 300 }} />
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </form>
        {['', 'true', 'false'].map(v => (
          <button key={v} className={'btn btn-sm ' + (filter === v ? 'btn-primary' : 'btn-ghost')} onClick={() => { setFilter(v); setPage(1) }}>
            {v === '' ? 'All' : v === 'true' ? 'Available' : 'Offline'}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="loading"><div className="spinner" /></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>DJ</th><th>Owner</th><th>Location</th><th>Rate/hr</th><th>Rating</th><th>Genres</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {djs.length === 0
                  ? <tr><td colSpan={8}><div className="empty"><p>No DJs found</p></div></td></tr>
                  : djs.map(d => (
                    <tr key={d.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{d.name}</div>
                        <div className="mono">ID: {d.id}</div>
                      </td>
                      <td style={{ color: 'var(--text2)', fontSize: 12 }}>
                        {d.owner ? d.owner.firstName + ' ' + d.owner.lastName : <span style={{ color: 'var(--text3)' }}>No owner</span>}
                        {d.owner && <div className="mono">{d.owner.email}</div>}
                      </td>
                      <td style={{ color: 'var(--text2)', fontSize: 12 }}>{d.locationCity || '—'}{d.locationState ? ', ' + d.locationState : ''}</td>
                      <td style={{ color: 'var(--gold)', fontWeight: 600 }}>₹{d.hourlyRate}</td>
                      <td>
                        <span style={{ color: 'var(--gold)' }}>★ </span>
                        <span style={{ color: 'var(--text2)' }}>{d.ratingAverage || '0'} ({d.ratingCount || 0})</span>
                      </td>
                      <td style={{ maxWidth: 140 }}>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {(d.genres || []).slice(0, 2).map(g => <span key={g} className="badge badge-purple" style={{ fontSize: 10 }}>{g}</span>)}
                          {(d.genres || []).length > 2 && <span style={{ fontSize: 11, color: 'var(--text3)' }}>+{d.genres.length - 2}</span>}
                        </div>
                      </td>
                      <td><span className={'badge ' + (d.isAvailable ? 'badge-green' : 'badge-red')}>{d.isAvailable ? 'Available' : 'Offline'}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          <button className="btn btn-ghost btn-xs" onClick={() => setEditDJ(d)}>Edit</button>
                          <button className="btn btn-ghost btn-xs" onClick={() => navigate('/djs/' + d.id)}>View</button>
                          <button className={'btn btn-xs ' + (d.isAvailable ? 'btn-danger' : 'btn-success')} onClick={() => handleToggle(d.id)}>
                            {d.isAvailable ? 'Disable' : 'Enable'}
                          </button>
                          <button className="btn btn-danger btn-xs" onClick={() => handleDelete(d.id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
          <span>Page {page} of {totalPages}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
        </div>
      )}

      {(showModal || editDJ) && <DJModal dj={editDJ} onClose={() => { setShowModal(false); setEditDJ(null) }} onSave={handleSave} />}
    </div>
  )
}
