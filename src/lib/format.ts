import { Timestamp } from 'firebase/firestore'
import type { FireDate } from './types'

export function toDate(value: FireDate): Date | null {
  if (!value) return null
  if (value instanceof Timestamp) return value.toDate()
  if (value instanceof Date) return value
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatDate(value: FireDate, includeTime = true) {
  const date = toDate(value)
  if (!date) return 'Sin registro'
  return new Intl.DateTimeFormat('es-EC', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date)
}

export function initials(name?: string) {
  return (name || 'Administrador')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function label(value?: string) {
  if (!value) return 'Sin dato'
  return value.charAt(0).toUpperCase() + value.slice(1).replaceAll('_', ' ')
}
