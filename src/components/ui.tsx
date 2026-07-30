import { LoaderCircle, Search, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { initials } from '../lib/format'

export function UserAvatar({ name, photoUrl, large = false, soft = false }: {
  name?: string
  photoUrl?: string
  large?: boolean
  soft?: boolean
}) {
  const [failedUrl, setFailedUrl] = useState('')

  const hasRemotePhoto = Boolean(
    photoUrl && /^https:\/\//i.test(photoUrl) && photoUrl !== failedUrl,
  )
  const className = [
    'avatar',
    large ? 'avatar--large' : '',
    soft ? 'avatar--soft' : '',
    hasRemotePhoto ? 'avatar--photo' : '',
  ].filter(Boolean).join(' ')

  return (
    <div className={className} aria-label={`Foto de ${name || 'usuario'}`}>
      {hasRemotePhoto ? (
        <img
          className="avatar__image"
          src={photoUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(photoUrl || '')}
        />
      ) : initials(name)}
    </div>
  )
}

export function Badge({ value, tone }: { value: string; tone?: 'success' | 'danger' | 'warning' | 'info' }) {
  const inferred =
    tone ||
    (['activo', 'aprobado', 'aprobada', 'exitoso', 'entrada'].includes(value)
      ? 'success'
      : ['rechazado', 'rechazada', 'bloqueado', 'inactivo'].includes(value)
        ? 'danger'
        : ['pendiente', 'intento'].includes(value)
          ? 'warning'
          : 'info')
  return <span className={`badge badge--${inferred}`}>{value}</span>
}

export function PageHeading({ eyebrow, title, description, actions }: {
  eyebrow: string
  title: string
  description: string
  actions?: ReactNode
}) {
  return (
    <header className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  )
}

export function SearchBox({ value, onChange, placeholder = 'Buscar...' }: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <label className="search-box">
      <Search size={18} />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  )
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">✓</div>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}

export function LoadingScreen({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? 'loading-inline' : 'loading-screen'}>
      <LoaderCircle className="spin" size={compact ? 20 : 34} />
      <span>{compact ? 'Actualizando…' : 'Preparando panel seguro…'}</span>
    </div>
  )
}

export function Modal({ title, subtitle, children, onClose }: {
  title: string
  subtitle?: string
  children: ReactNode
  onClose: () => void
}) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <header className="modal__header">
          <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button className="icon-button" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        </header>
        {children}
      </section>
    </div>
  )
}
