import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { auth, db, functions, storage } from './firebase'
import type { AccessPoint, RegistrationRequest, ResidentialUnit, SafeUser } from './types'

async function audit(action: string, entity: string, entityId: string, result = 'exitoso') {
  await addDoc(collection(db, 'auditoria'), {
    usuarioId: auth.currentUser?.uid || '',
    accion: action,
    entidad: entity,
    entidadId: entityId,
    fechaHoraServidor: serverTimestamp(),
    resultado: result,
    motivo: '',
  })
}

export async function toggleUserStatus(user: SafeUser) {
  const next = user.estado === 'activo' ? 'inactivo' : 'activo'
  await updateManagedUser({ ...user, estado: next })
}

export interface ManagedUserInput {
  email: string
  password: string
  fullName: string
  phone?: string
  documentId?: string
  role: 'guardia' | 'residente'
  employeeId?: string
  shift?: string
}

export async function createManagedUser(input: ManagedUserInput) {
  return httpsCallable<ManagedUserInput, { ok: boolean; uid: string }>(functions, 'adminCreateUser')(input)
}

export async function updateManagedUser(user: SafeUser) {
  return httpsCallable(functions, 'adminUpdateUser')({
    uid: user.id || user.uid,
    fullName: user.nombreCompleto,
    phone: user.telefono || '',
    documentId: user.documentoIdentidad || '',
    role: user.rol,
    unitId: user.unidadId || '',
    status: user.estado,
    employeeId: user.identificacionLaboral || '',
    shift: user.turno || '',
    accessPointIds: user.puntoAccesoIds || [],
  })
}

export async function deleteManagedUser(uid: string) {
  return httpsCallable<{ uid: string }, { ok: boolean }>(functions, 'adminDeleteUser')({ uid })
}

export async function uploadUserPhoto(uid: string, file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Selecciona una imagen JPG, PNG o WebP.')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('La fotografía no puede superar los 5 MB.')
  }
  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const photoRef = ref(storage, `user_profiles/${uid}/admin-${Date.now()}.${extension}`)
  await uploadBytes(photoRef, file, {
    contentType: file.type,
    cacheControl: 'public,max-age=3600',
    customMetadata: { uploadedBy: auth.currentUser?.uid || '' },
  })
  const fotoUrl = await getDownloadURL(photoRef)
  await updateDoc(doc(db, 'usuarios', uid), { fotoUrl, actualizadoEn: serverTimestamp() })
  await audit('actualizar_foto_usuario', 'usuarios', uid)
  return fotoUrl
}

export async function approveRequest(request: RegistrationRequest) {
  const requestRef = doc(db, 'solicitudes_registro', request.id)
  const userRef = doc(db, 'usuarios', request.uid)
  const notificationRef = doc(collection(db, 'notificaciones'))
  const adminUid = auth.currentUser?.uid || ''

  await runTransaction(db, async (transaction) => {
    transaction.set(
      userRef,
      {
        uid: request.uid,
        nombreCompleto: request.nombreGoogle,
        correo: request.correo,
        telefono: '',
        documentoIdentidad: '',
        rol: 'residente',
        estado: 'activo',
        fotoUrl: request.fotoGoogleUrl || null,
        unidadId: null,
        residentQrToken: `RES-${request.uid.slice(0, 10).toUpperCase()}`,
        deviceTokens: [],
        perfilCompleto: false,
        proveedorAuth: 'google',
        terminosAceptadosEn: serverTimestamp(),
        creadoEn: serverTimestamp(),
        ultimoAccesoEn: null,
        actualizadoEn: serverTimestamp(),
      },
      { merge: true },
    )
    transaction.set(
      requestRef,
      {
        estado: 'aprobada',
        aprobadaPor: adminUid,
        aprobadaEn: serverTimestamp(),
        actualizadoEn: serverTimestamp(),
      },
      { merge: true },
    )
    transaction.set(notificationRef, {
      usuarioId: request.uid,
      titulo: 'Registro aprobado',
      mensaje: 'Tu registro fue aprobado. Completa tus datos y fotografía para usar SafeGate.',
      tipo: 'sistema',
      entidadId: request.uid,
      enviadaEn: serverTimestamp(),
      leida: false,
      estadoEnvio: 'pendiente',
    })
  })
  await audit('aprobar_registro', 'solicitudes_registro', request.uid)
}

export async function rejectRequest(request: RegistrationRequest, reason: string) {
  await setDoc(
    doc(db, 'solicitudes_registro', request.id),
    {
      estado: 'rechazada',
      rechazadaPor: auth.currentUser?.uid || '',
      rechazadaEn: serverTimestamp(),
      motivoRechazo: reason.trim() || 'Solicitud rechazada por seguridad.',
      actualizadoEn: serverTimestamp(),
    },
    { merge: true },
  )
  await audit('rechazar_registro', 'solicitudes_registro', request.id)
}

export async function saveAccessPoint(point: Partial<AccessPoint>) {
  const ref = point.id
    ? doc(db, 'puntos_acceso', point.id)
    : doc(collection(db, 'puntos_acceso'))
  await setDoc(
    ref,
    {
      puntoAccesoId: ref.id,
      nombre: point.nombre?.trim(),
      latitud: Number(point.latitud || 0),
      longitud: Number(point.longitud || 0),
      radioPermitidoMetros: Number(point.radioPermitidoMetros || 30),
      estado: point.estado || 'activo',
      actualizadoEn: serverTimestamp(),
    },
    { merge: true },
  )
  await audit(point.id ? 'actualizar_punto_acceso' : 'crear_punto_acceso', 'puntos_acceso', ref.id)
}

export async function deleteAccessPoint(id: string) {
  await deleteDoc(doc(db, 'puntos_acceso', id))
  await audit('eliminar_punto_acceso', 'puntos_acceso', id)
}

export async function saveUnit(unit: Partial<ResidentialUnit>) {
  const ref = unit.id ? doc(db, 'unidades', unit.id) : doc(collection(db, 'unidades'))
  await setDoc(ref, {
    unidadId: ref.id,
    numero: unit.numero?.trim(),
    bloque: unit.bloque?.trim() || '',
    piso: unit.piso?.trim() || '',
    residenteIds: unit.residenteIds || [],
    estado: unit.estado || 'activa',
    actualizadoEn: serverTimestamp(),
  }, { merge: true })
  await audit(unit.id ? 'actualizar_unidad' : 'crear_unidad', 'unidades', ref.id)
}

export async function deleteUnit(id: string) {
  await deleteDoc(doc(db, 'unidades', id))
  await audit('eliminar_unidad', 'unidades', id)
}

export async function deleteVisitor(id: string) {
  await deleteDoc(doc(db, 'visitantes', id))
  await audit('eliminar_visitante', 'visitantes', id)
}

export async function toggleVisitorRestriction(id: string, restricted: boolean) {
  await updateDoc(doc(db, 'visitantes', id), { restringido: restricted, actualizadoEn: serverTimestamp() })
  await audit(restricted ? 'restringir_visitante' : 'habilitar_visitante', 'visitantes', id)
}

export async function deleteInvitation(id: string) {
  await deleteDoc(doc(db, 'invitaciones', id))
  await audit('eliminar_invitacion', 'invitaciones', id)
}

export async function markNotificationRead(id: string) {
  await updateDoc(doc(db, 'notificaciones', id), { leida: true })
}

export async function markAllNotificationsRead(ids: string[]) {
  await Promise.all(ids.map(markNotificationRead))
}

export async function loadUser(uid: string) {
  const snapshot = await getDoc(doc(db, 'usuarios', uid))
  return snapshot.data() as SafeUser | undefined
}
