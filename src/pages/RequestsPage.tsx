import { Check, Clock3, X } from 'lucide-react'
import { useState } from 'react'
import { Badge, EmptyState, Modal, PageHeading, UserAvatar } from '../components/ui'
import { approveRequest, rejectRequest } from '../lib/adminActions'
import { formatDate, initials } from '../lib/format'
import type { RegistrationRequest } from '../lib/types'
import { useLiveCollection } from '../lib/useLiveData'

export function RequestsPage() {
  const { data: requests, error } = useLiveCollection<RegistrationRequest>('solicitudes_registro')
  const [selected, setSelected] = useState<RegistrationRequest | null>(null)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const pending = requests.filter((item) => item.estado === 'pendiente')
  const history = requests.filter((item) => item.estado !== 'pendiente')

  async function approve(item: RegistrationRequest) {
    setBusy(true); setMessage('')
    try { await approveRequest(item); setMessage('Solicitud aprobada y usuario residente habilitado.') }
    catch { setMessage('No fue posible aprobar la solicitud.') }
    finally { setBusy(false) }
  }

  async function reject() {
    if (!selected) return
    setBusy(true); setMessage('')
    try { await rejectRequest(selected, reason); setSelected(null); setReason(''); setMessage('Solicitud rechazada.') }
    catch { setMessage('No fue posible rechazar la solicitud.') }
    finally { setBusy(false) }
  }

  return (
    <>
      <PageHeading eyebrow="INCORPORACIÓN" title="Solicitudes de registro" description="Revisa y aprueba nuevos residentes con identidad de Google validada." actions={<div className="pending-chip"><Clock3 size={17}/>{pending.length} pendientes</div>} />
      {(message || error) && <div className={error ? 'notice notice--error' : 'notice'}>{error || message}</div>}
      <section className="request-grid">
        {pending.length === 0 ? <div className="card request-empty"><EmptyState title="Todo está al día" description="No existen solicitudes pendientes de revisión." /></div> : pending.map((item) => (
          <article className="card request-card" key={item.id}>
            <div className="request-card__top"><UserAvatar name={item.nombreGoogle} photoUrl={item.fotoGoogleUrl} large /><Badge value="pendiente" /></div>
            <h3>{item.nombreGoogle}</h3><p>{item.correo}</p>
            <div className="request-card__meta"><span>Solicitud recibida</span><strong>{formatDate(item.creadoEn)}</strong></div>
            <div className="request-card__actions"><button className="button button--danger-soft" onClick={() => setSelected(item)}><X size={17}/>Rechazar</button><button className="button button--primary" disabled={busy} onClick={() => approve(item)}><Check size={17}/>Aprobar</button></div>
          </article>
        ))}
      </section>
      {history.length > 0 && <section className="card table-card"><div className="card__header"><div><span className="card__eyebrow">HISTORIAL</span><h2>Solicitudes procesadas</h2></div></div><div className="table-scroll"><table><thead><tr><th>Solicitante</th><th>Estado</th><th>Fecha</th><th>Observación</th></tr></thead><tbody>{history.map((item) => <tr key={item.id}><td><div className="user-cell"><span className="avatar avatar--soft">{initials(item.nombreGoogle)}</span><div><strong>{item.nombreGoogle}</strong><span>{item.correo}</span></div></div></td><td><Badge value={item.estado}/></td><td>{formatDate(item.creadoEn)}</td><td>{item.motivoRechazo || 'Sin observaciones'}</td></tr>)}</tbody></table></div></section>}
      {selected && <Modal title="Rechazar solicitud" subtitle={`Indica el motivo para ${selected.nombreGoogle}.`} onClose={() => setSelected(null)}><div className="modal__body"><label className="field-label">Motivo del rechazo</label><textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={4} placeholder="Ej. No se pudo validar la residencia…"/><div className="modal__actions"><button className="button button--ghost" onClick={() => setSelected(null)}>Cancelar</button><button className="button button--danger" disabled={busy} onClick={reject}>{busy ? 'Procesando…' : 'Confirmar rechazo'}</button></div></div></Modal>}
    </>
  )
}
