import { TicketCheck, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge, EmptyState, PageHeading, SearchBox, UserAvatar } from '../components/ui'
import { deleteInvitation } from '../lib/adminActions'
import { formatDate } from '../lib/format'
import type { Invitation, SafeUser, Visitor } from '../lib/types'
import { useLiveCollection } from '../lib/useLiveData'

export function InvitationsPage() {
  const invitationsData = useLiveCollection<Invitation>('invitaciones')
  const { data: visitors } = useLiveCollection<Visitor>('visitantes')
  const { data: users } = useLiveCollection<SafeUser>('usuarios')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('todas')
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  const rows = useMemo(() => invitationsData.data.filter((item) => {
    const visitor = visitors.find((value) => value.id === item.visitanteId)
    const resident = users.find((value) => value.id === item.residenteUsuarioId)
    const term = `${visitor?.nombreCompleto || ''} ${resident?.nombreCompleto || ''} ${item.tipo || ''}`.toLowerCase()
    return (status === 'todas' || item.estado === status) && term.includes(search.toLowerCase())
  }), [invitationsData.data, visitors, users, search, status])

  async function remove(id: string) {
    if (!window.confirm('¿Eliminar esta invitación definitivamente?')) return
    setBusy(id); setMessage('')
    try { await deleteInvitation(id); setMessage('Invitación eliminada.') }
    catch { setMessage('No se pudo eliminar la invitación.') }
    finally { setBusy('') }
  }

  return <>
    <PageHeading eyebrow="CONTROL DE VISITAS" title="Invitaciones" description="Consulta quién invitó, a qué visitante, su vigencia y estado actual." actions={<span className="live-chip"><TicketCheck size={16}/>{invitationsData.data.length} registradas</span>}/>
    <section className="card table-card">
      <div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Buscar visitante o residente…"/><div className="segmented">{['todas','activa','usada','vencida','cancelada'].map((item) => <button key={item} className={status === item ? 'active' : ''} onClick={() => setStatus(item)}>{item}</button>)}</div></div>
      {(message || invitationsData.error) && <div className={invitationsData.error || message.startsWith('No') ? 'notice notice--error' : 'notice'}>{invitationsData.error || message}</div>}
      {!invitationsData.loading && rows.length === 0 ? <EmptyState title="No encontramos invitaciones" description="Cambia los filtros o espera a que un residente cree una invitación."/> : <div className="table-scroll"><table><thead><tr><th>Visitante</th><th>Creada por</th><th>Tipo</th><th>Inicio</th><th>Finaliza</th><th>Estado</th><th className="text-right">Acción</th></tr></thead><tbody>{rows.map((item) => {const visitor=visitors.find((value)=>value.id===item.visitanteId);const resident=users.find((value)=>value.id===item.residenteUsuarioId);return <tr key={item.id}><td><div className="user-cell"><UserAvatar name={visitor?.nombreCompleto} photoUrl={visitor?.fotoUrl} soft/><div><strong>{visitor?.nombreCompleto || 'Visitante sin identificar'}</strong><span>{visitor?.documentoIdentidad || item.visitanteId || '—'}</span></div></div></td><td>{resident?.nombreCompleto || item.residenteUsuarioId || '—'}</td><td>{item.tipo || 'Visita'}</td><td>{formatDate(item.inicioEn)}</td><td>{formatDate(item.finEn)}</td><td><Badge value={item.estado}/></td><td className="text-right"><button className="icon-action icon-action--danger" disabled={busy === item.id} title="Eliminar invitación" onClick={() => void remove(item.id)}><Trash2 size={16}/></button></td></tr>})}</tbody></table></div>}
    </section>
  </>
}
