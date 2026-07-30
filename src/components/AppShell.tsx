import {
  Activity,
  Building2,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  MapPinned,
  TicketCheck,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { UserAvatar } from './ui'
import { NotificationCenter } from './NotificationCenter'

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/usuarios', label: 'Usuarios', icon: Users },
  { to: '/residencias', label: 'Residencias', icon: Building2 },
  { to: '/visitantes', label: 'Visitantes', icon: Users },
  { to: '/invitaciones', label: 'Invitaciones', icon: TicketCheck },
  { to: '/solicitudes', label: 'Solicitudes', icon: ClipboardCheck },
  { to: '/accesos', label: 'Historial de accesos', icon: Activity },
  { to: '/puntos-acceso', label: 'Puntos de acceso', icon: Building2 },
  { to: '/ubicacion-guardias', label: 'Ubicación de guardias', icon: MapPinned },
  { to: '/auditoria', label: 'Auditoría', icon: ShieldCheck },
]

export function AppShell() {
  const { profile, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
        <div className="brand">
          <div className="brand__mark"><ShieldCheck size={25} /></div>
          <div><strong>SafeGate</strong><span>Administración</span></div>
          <button className="sidebar__close" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú"><X /></button>
        </div>
        <div className="sidebar__section-label">MENÚ PRINCIPAL</div>
        <nav>
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}
            >
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__status">
          <span className="live-dot" />
          <div><strong>Sistema conectado</strong><span>Datos en tiempo real</span></div>
        </div>
        <button className="nav-item nav-item--logout" onClick={logout}>
          <LogOut size={19} /><span>Cerrar sesión</span>
        </button>
      </aside>
      {menuOpen && <button className="mobile-overlay" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú" />}
      <div className="app-main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Abrir menú"><Menu /></button>
          <div className="topbar__context">
            <span>Panel administrativo</span>
            <strong>{navigation.find((item) => item.to === location.pathname)?.label || 'SafeGate'}</strong>
          </div>
          <div className="topbar__actions">
            <NotificationCenter />
            <div className="profile-chip">
              <UserAvatar name={profile?.nombreCompleto} photoUrl={profile?.fotoUrl} />
              <div><strong>{profile?.nombreCompleto || 'Administrador'}</strong><span>Administrador</span></div>
            </div>
          </div>
        </header>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  )
}
