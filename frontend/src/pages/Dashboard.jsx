import { useEffect, useState } from 'react'
import { api } from '../utils/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const statusColor = s => ({ Completed: 'badge-green', Pending: 'badge-gold', Cancelled: 'badge-red', Confirmed: 'badge-blue', 'In Progress': 'badge-purple' }[s] || 'badge-gray')

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div className="stat-card animate-in">
      <div className="stat-card-glow" style={{ background: color }} />
      <div style={{ fontSize: 22, marginBottom: 10 }}>{icon}</div>
      <div className="stat-card-label">{label}</div>
      <div className="stat-card-value" style={{ color }}>{value ?? '—'}</div>
      {sub && <div className="stat-card-sub">{sub}</div>}
    </div>
  )
}

const CT = (props) => {
  if (!props.active || !props.payload?.length) return null
  return (
    <div style={{ background: 'var(--raised)', border: '1px solid var(--border2)', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: 'var(--text)' }}>
      <p style={{ marginBottom: 4, color: 'var(--text2)' }}>{props.label}</p>
      {props.payload.map((e, i) => <div key={i}>{e.name}: <b style={{ color: 'var(--glow)' }}>{e.value}</b></div>)}
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.dashboard().then(r => { if (r.success) setData(r.data); setLoading(false) })
  }, [])

  if (loading) return <div className="loading"><div className="spinner" /><p>Loading dashboard...</p></div>
  if (!data) return <div className="alert alert-error">Failed to load. Is the backend running?</div>

  const { stats, monthlyStats, recentBookings, recentUsers } = data

  return (
    <div className="page animate-in">
      <div className="page-header">
        <div className="page-header-left">
          <h2>Dashboard</h2>
          <p>Platform overview — live data from your backend</p>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', textAlign: 'right' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Users" value={stats.totalUsers} icon="◉" color="var(--blue)" sub={'+' + stats.newUsersThisWeek + ' this week'} />
        <StatCard label="Total DJs" value={stats.totalDJs} icon="♫" color="var(--glow)" sub={stats.activeDJs + ' available now'} />
        <StatCard label="Total Bookings" value={stats.totalBookings} icon="◎" color="var(--green)" sub={stats.bookingsThisMonth + ' this month'} />
        <StatCard label="Pending" value={stats.pendingBookings} icon="⏳" color="var(--gold)" sub={stats.confirmedBookings + ' confirmed'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card animate-in">
          <div className="card-header"><h3>Bookings — Last 6 Months</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyStats} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CT />} cursor={{ fill: 'rgba(124,111,255,0.06)' }} />
                <Bar dataKey="bookings" fill="var(--glow)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card animate-in">
          <div className="card-header"><h3>Booking Breakdown</h3></div>
          <div className="card-body">
            {[
              { label: 'Completed', val: stats.completedBookings, color: 'var(--green)' },
              { label: 'Confirmed', val: stats.confirmedBookings, color: 'var(--blue)' },
              { label: 'Pending', val: stats.pendingBookings, color: 'var(--gold)' },
              { label: 'Cancelled', val: stats.cancelledBookings, color: 'var(--red)' },
            ].map(item => {
              const pct = stats.totalBookings ? Math.round((item.val / stats.totalBookings) * 100) : 0
              return (
                <div key={item.label} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: 'var(--text2)' }}>{item.label}</span>
                    <span style={{ fontSize: 12, color: item.color, fontWeight: 600 }}>{item.val} ({pct}%)</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--border2)', borderRadius: 2 }}>
                    <div style={{ width: pct + '%', height: '100%', background: item.color, borderRadius: 2, boxShadow: '0 0 6px ' + item.color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20 }}>
        <div className="card animate-in">
          <div className="card-header"><h3>Recent Bookings</h3></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>User</th><th>DJ</th><th>Event</th><th>Status</th></tr></thead>
              <tbody>
                {recentBookings.length === 0
                  ? <tr><td colSpan={4}><div className="empty"><p>No bookings yet</p></div></td></tr>
                  : recentBookings.map(b => (
                    <tr key={b.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{b.user?.firstName} {b.user?.lastName}</div>
                        <div className="mono">{b.user?.email}</div>
                      </td>
                      <td style={{ color: 'var(--text2)' }}>{b.dj?.name || '—'}</td>
                      <td style={{ color: 'var(--text2)' }}>{b.eventType || '—'}</td>
                      <td><span className={'badge ' + statusColor(b.status)}>{b.status}</span></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card animate-in">
          <div className="card-header"><h3>New Users</h3></div>
          <div style={{ padding: 0 }}>
            {recentUsers.map(u => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, var(--glow), var(--glow2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>
                  {u.firstName?.[0]}{u.lastName?.[0]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{u.firstName} {u.lastName}</div>
                  <div className="mono" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                </div>
                <span className={'badge ' + (u.role === 'dj' ? 'badge-gold' : u.role === 'admin' ? 'badge-purple' : 'badge-blue')}>{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
