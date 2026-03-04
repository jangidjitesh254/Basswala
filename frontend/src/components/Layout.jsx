import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const nav = [
  { to: '/dashboard', icon: '◈', label: 'Dashboard' },
  { to: '/users', icon: '◉', label: 'Users' },
  { to: '/djs', icon: '♫', label: 'DJs' },
  { to: '/bookings', icon: '◎', label: 'Bookings' },
  { to: '/reports', icon: '▦', label: 'Reports' },
]

export default function Layout({ children }) {
  const { admin, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, background: 'var(--deep)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: 3, color: 'var(--text)', lineHeight: 1 }}>BASSWALA</div>
          <div style={{ fontSize: 10, color: 'var(--glow)', letterSpacing: 4, textTransform: 'uppercase', marginTop: 4, fontWeight: 600 }}>ADMIN CONSOLE</div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '20px 12px' }}>
          <div style={{ fontSize: 9, color: 'var(--text3)', letterSpacing: 2, textTransform: 'uppercase', padding: '0 8px', marginBottom: 10, fontWeight: 700 }}>Navigation</div>
          {nav.map(item => (
            <NavLink key={item.to} to={item.to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8, marginBottom: 2,
              textDecoration: 'none', fontSize: 13, fontWeight: 600,
              transition: 'all 0.15s',
              background: isActive ? 'rgba(124,111,255,0.12)' : 'transparent',
              color: isActive ? 'var(--glow)' : 'var(--text2)',
              borderLeft: `2px solid ${isActive ? 'var(--glow)' : 'transparent'}`,
              letterSpacing: 0.3,
            })}>
              <span style={{ fontSize: 15, width: 20, textAlign: 'center' }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Server status */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 6px var(--green)' }} />
            <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>localhost:5000</span>
          </div>
        </div>

        {/* User */}
        <div style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--glow), var(--glow2))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700, color: '#fff',
              boxShadow: '0 0 12px rgba(124,111,255,0.4)'
            }}>
              {admin?.firstName?.[0]}{admin?.lastName?.[0]}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{admin?.firstName} {admin?.lastName}</div>
              <div style={{ fontSize: 10, color: 'var(--glow)', letterSpacing: 1, textTransform: 'uppercase' }}>Administrator</div>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}
            onClick={() => { logout(); navigate('/login') }}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ marginLeft: 220, flex: 1, padding: '32px 36px', position: 'relative', zIndex: 1, minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  )
}
