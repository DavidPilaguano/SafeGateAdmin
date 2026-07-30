import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { LoadingScreen } from './components/ui'
import { useAuth } from './contexts/AuthContext'
import { LoginPage } from './pages/LoginPage'

const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const UsersPage = lazy(() => import('./pages/UsersPage').then((module) => ({ default: module.UsersPage })))
const RequestsPage = lazy(() => import('./pages/RequestsPage').then((module) => ({ default: module.RequestsPage })))
const AccessLogsPage = lazy(() => import('./pages/AccessLogsPage').then((module) => ({ default: module.AccessLogsPage })))
const AccessPointsPage = lazy(() => import('./pages/AccessPointsPage').then((module) => ({ default: module.AccessPointsPage })))
const AuditPage = lazy(() => import('./pages/AuditPage').then((module) => ({ default: module.AuditPage })))
const GuardLocationsPage = lazy(() => import('./pages/GuardLocationsPage').then((module) => ({ default: module.GuardLocationsPage })))
const UnitsPage = lazy(() => import('./pages/UnitsPage').then((module) => ({ default: module.UnitsPage })))
const VisitorsPage = lazy(() => import('./pages/VisitorsPage').then((module) => ({ default: module.VisitorsPage })))
const InvitationsPage = lazy(() => import('./pages/InvitationsPage').then((module) => ({ default: module.InvitationsPage })))

export default function App() {
  const { profile, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!profile) return <LoginPage />

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="usuarios" element={<UsersPage />} />
          <Route path="residencias" element={<UnitsPage />} />
          <Route path="visitantes" element={<VisitorsPage />} />
          <Route path="invitaciones" element={<InvitationsPage />} />
          <Route path="solicitudes" element={<RequestsPage />} />
          <Route path="accesos" element={<AccessLogsPage />} />
          <Route path="puntos-acceso" element={<AccessPointsPage />} />
          <Route path="ubicacion-guardias" element={<GuardLocationsPage />} />
          <Route path="auditoria" element={<AuditPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
