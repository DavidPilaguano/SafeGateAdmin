import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { auth, db } from '../lib/firebase'
import type { AdminProfile } from '../lib/types'

interface AuthContextValue {
  firebaseUser: User | null
  profile: AdminProfile | null
  loading: boolean
  error: string
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function friendlyAuthError(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'Correo o contraseña incorrectos.'
  if (code.includes('invalid-email')) return 'Ingresa un correo electrónico válido.'
  if (code.includes('user-disabled')) return 'Esta cuenta está deshabilitada. Contacta al administrador.'
  if (code.includes('too-many-requests')) return 'Demasiados intentos. Espera unos minutos e inténtalo nuevamente.'
  if (code.includes('network-request-failed')) return 'No se pudo conectar. Revisa tu conexión a internet.'
  if (code.includes('popup-closed')) return 'Se cerró la ventana de acceso.'
  if (code.includes('unauthorized-domain')) return 'Agrega este dominio en Firebase Authentication.'
  return 'No fue posible iniciar sesión. Intenta nuevamente.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      setLoading(true)
      setFirebaseUser(user)
      setProfile(null)
      if (!user) {
        setLoading(false)
        return
      }
      try {
        const profileSnap = await getDoc(doc(db, 'usuarios', user.uid))
        const data = profileSnap.data() as AdminProfile | undefined
        if (!profileSnap.exists() || data?.rol !== 'admin' || data?.estado !== 'activo') {
          await signOut(auth)
          setError('Esta cuenta no tiene acceso administrativo activo.')
          setLoading(false)
          return
        }
        setProfile({ ...data, uid: user.uid })
      } catch {
        setError('No se pudo validar el perfil administrador.')
      } finally {
        setLoading(false)
      }
    })
  }, [])

  async function login(email: string, password: string) {
    setError('')
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (loginError) {
      setError(friendlyAuthError(loginError))
      throw loginError
    }
  }

  async function loginWithGoogle() {
    setError('')
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (loginError) {
      setError(friendlyAuthError(loginError))
      throw loginError
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      profile,
      loading,
      error,
      login,
      loginWithGoogle,
      logout: () => signOut(auth),
      clearError: () => setError(''),
    }),
    [firebaseUser, profile, loading, error],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return value
}
