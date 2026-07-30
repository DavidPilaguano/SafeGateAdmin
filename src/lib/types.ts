import type { Timestamp } from 'firebase/firestore'

export type FireDate = Timestamp | Date | string | null | undefined

export interface AdminProfile {
  uid: string
  nombreCompleto: string
  correo: string
  rol: 'admin' | 'guardia' | 'residente'
  estado: 'activo' | 'inactivo' | 'bloqueado'
  fotoUrl?: string
}

export interface SafeUser extends AdminProfile {
  id: string
  telefono?: string
  documentoIdentidad?: string
  unidadId?: string
  perfilCompleto?: boolean
  creadoEn?: FireDate
  ultimoAccesoEn?: FireDate
  identificacionLaboral?: string
  turno?: string
  puntoAccesoIds?: string[]
}

export interface GuardProfile {
  id: string
  guardiaId?: string
  usuarioId: string
  identificacionLaboral?: string
  turno?: string
  estado: 'activo' | 'inactivo'
  puntoAccesoIds?: string[]
}

export interface ResidentialUnit {
  id: string
  unidadId?: string
  numero: string
  bloque?: string
  piso?: string
  residenteIds?: string[]
  estado: 'activa' | 'inactiva'
}

export interface RegistrationRequest {
  id: string
  uid: string
  nombreGoogle: string
  correo: string
  fotoGoogleUrl?: string
  estado: 'pendiente' | 'aprobada' | 'rechazada' | 'completada'
  creadoEn?: FireDate
  motivoRechazo?: string
}

export interface AccessLog {
  id: string
  tipo: 'entrada' | 'salida' | 'intento'
  resultado: 'aprobado' | 'rechazado' | 'indeterminado'
  metodoValidacion?: string
  motivo?: string
  visitanteId?: string
  residenteId?: string
  guardiaId?: string
  puntoAccesoId?: string
  fechaHoraServidor?: FireDate
}

export interface AccessPoint {
  id: string
  puntoAccesoId?: string
  nombre: string
  latitud: number
  longitud: number
  radioPermitidoMetros: number
  estado: 'activo' | 'inactivo'
}

export interface AuditEvent {
  id: string
  usuarioId?: string
  accion: string
  entidad: string
  entidadId?: string
  resultado: string
  motivo?: string
  fechaHoraServidor?: FireDate
}

export interface Invitation {
  id: string
  estado: string
  creadaEn?: FireDate
  inicioEn?: FireDate
  finEn?: FireDate
  visitanteId?: string
  residenteUsuarioId?: string
  tipo?: string
}

export interface Visitor {
  id: string
  nombreCompleto?: string
  estado?: string
  restringido?: boolean
  documentoIdentidad?: string
  telefono?: string
  creadoPorUsuarioId?: string
  fotoUrl?: string
}

export interface GuardLocation {
  id: string
  guardiaUid: string
  nombreGuardia?: string
  latitud?: number
  longitud?: number
  precisionMetros?: number
  velocidadMps?: number
  rumboGrados?: number
  turnoActivo: boolean
  turnoIniciadoEn?: FireDate
  turnoFinalizadoEn?: FireDate
  actualizadaEn?: FireDate
}

export interface AdminNotification {
  id: string
  usuarioId: string
  titulo: string
  mensaje: string
  tipo?: string
  entidadId?: string
  leida: boolean
  enviadaEn?: FireDate
}
