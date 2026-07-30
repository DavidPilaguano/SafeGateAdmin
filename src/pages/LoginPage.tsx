import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAuth } from '../contexts/AuthContext'

export function LoginPage() {
  const { login, loginWithGoogle, error, clearError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    try { await login(email, password) } catch { /* message is handled by context */ } finally { setBusy(false) }
  }

  async function googleLogin() {
    setBusy(true)
    try { await loginWithGoogle() } catch { /* message is handled by context */ } finally { setBusy(false) }
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="login-visual__orb login-visual__orb--one" />
        <div className="login-visual__orb login-visual__orb--two" />
        <div className="login-brand"><ShieldCheck /><span>SafeGate</span></div>
        <div className="login-message">
          <span className="login-kicker">CONTROL CENTRAL</span>
          <h1>Seguridad clara.<br />Decisiones rápidas.</h1>
          <p>Administra residentes, accesos y operaciones desde una sola vista, en tiempo real.</p>
          <div className="login-proof">
            <div><strong>24/7</strong><span>Visibilidad</span></div>
            <div><strong>100%</strong><span>Trazabilidad</span></div>
            <div><strong>Live</strong><span>Firebase</span></div>
          </div>
        </div>
        <p className="login-visual__footer">Panel exclusivo para administradores autorizados</p>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <div className="login-card__icon"><LockKeyhole /></div>
          <span className="eyebrow">ACCESO SEGURO</span>
          <h2>Bienvenido de nuevo</h2>
          <p>Ingresa con tu cuenta administrativa de SafeGate.</p>
          <form onSubmit={submit}>
            <label className="field-label">Correo electrónico</label>
            <div className="input-with-icon"><Mail size={18} /><input type="email" value={email} onChange={(e) => { setEmail(e.target.value); clearError() }} placeholder="admin@safegate.com" required /></div>
            <label className="field-label">Contraseña</label>
            <div className="input-with-icon"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); clearError() }} placeholder="••••••••" required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Mostrar contraseña">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
            {error && <div className="form-error">{error}</div>}
            <button className="button button--primary button--full" disabled={busy}>{busy ? 'Validando…' : 'Ingresar al panel'}</button>
          </form>
          <div className="divider"><span>o continúa con</span></div>
          <button className="button button--google button--full" onClick={googleLogin} disabled={busy}><span className="google-g">G</span>Google</button>
          <div className="login-security"><ShieldCheck size={16} />Protegido por Firebase Authentication</div>
        </div>
      </section>
    </main>
  )
}
