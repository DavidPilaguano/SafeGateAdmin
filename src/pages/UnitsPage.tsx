import { Building2, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Badge, EmptyState, Modal, PageHeading } from '../components/ui'
import { deleteUnit, saveUnit } from '../lib/adminActions'
import type { ResidentialUnit, SafeUser } from '../lib/types'
import { useLiveCollection } from '../lib/useLiveData'

const emptyUnit: Partial<ResidentialUnit> = { numero: '', bloque: '', piso: '', estado: 'activa', residenteIds: [] }

export function UnitsPage() {
  const { data: units, error } = useLiveCollection<ResidentialUnit>('unidades')
  const { data: users } = useLiveCollection<SafeUser>('usuarios')
  const [editing, setEditing] = useState<Partial<ResidentialUnit> | null>(null)
  const [deleting, setDeleting] = useState<ResidentialUnit | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault(); if (!editing?.numero?.trim()) return
    setBusy(true)
    try { await saveUnit(editing); setEditing(null); setMessage('Residencia guardada.') }
    catch { setMessage('No se pudo guardar la residencia.') }
    finally { setBusy(false) }
  }
  async function remove() {
    if (!deleting) return
    setBusy(true)
    try { await deleteUnit(deleting.id); setDeleting(null); setMessage('Residencia eliminada.') }
    catch { setMessage('No se pudo eliminar. Verifica que no tenga residentes asignados.') }
    finally { setBusy(false) }
  }

  return <>
    <PageHeading eyebrow="COMUNIDAD" title="Residencias y unidades" description="Administra bloques, casas, departamentos y sus residentes asignados." actions={<button className="button button--primary" onClick={() => setEditing({ ...emptyUnit })}><Plus size={17}/>Nueva unidad</button>}/>
    {(message || error) && <div className={error || message.startsWith('No') ? 'notice notice--error' : 'notice'}>{error || message}</div>}
    <section className="point-grid">{units.length === 0 ? <div className="card point-empty"><EmptyState title="Sin residencias" description="Crea la primera unidad residencial."/></div> : units.map((unit) => <article className="card point-card" key={unit.id}>
      <div className="point-card__head"><span className="point-card__icon"><Building2/></span><Badge value={unit.estado}/></div>
      <h3>{unit.bloque ? `${unit.bloque} · ` : ''}{unit.numero}</h3><p>{unit.piso ? `Piso ${unit.piso}` : 'Sin piso especificado'}</p>
      <div className="point-card__radius"><span><Users size={15}/> Residentes</span><strong>{users.filter((u) => u.unidadId === unit.id).length}</strong></div>
      <div className="card-actions"><button className="button button--soft" onClick={() => setEditing({ ...unit })}><Pencil size={16}/>Editar</button><button className="icon-action icon-action--danger" onClick={() => setDeleting(unit)}><Trash2 size={16}/></button></div>
    </article>)}</section>
    {editing && <Modal title={editing.id ? 'Editar residencia' : 'Nueva residencia'} subtitle="Define la identificación visible para residentes y guardias." onClose={() => setEditing(null)}><form className="modal__body" onSubmit={submit}>
      <div className="form-grid"><div><label className="field-label">Número o nombre</label><input required value={editing.numero || ''} onChange={(e) => setEditing({...editing, numero:e.target.value})}/></div><div><label className="field-label">Bloque / torre</label><input value={editing.bloque || ''} onChange={(e) => setEditing({...editing, bloque:e.target.value})}/></div></div>
      <div className="form-grid"><div><label className="field-label">Piso</label><input value={editing.piso || ''} onChange={(e) => setEditing({...editing, piso:e.target.value})}/></div><div><label className="field-label">Estado</label><select value={editing.estado} onChange={(e) => setEditing({...editing, estado:e.target.value as ResidentialUnit['estado']})}><option value="activa">Activa</option><option value="inactiva">Inactiva</option></select></div></div>
      <div className="modal__actions"><button type="button" className="button button--ghost" onClick={() => setEditing(null)}>Cancelar</button><button className="button button--primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar residencia'}</button></div>
    </form></Modal>}
    {deleting && <Modal title="Eliminar residencia" subtitle={`${deleting.bloque || ''} ${deleting.numero}`} onClose={() => setDeleting(null)}><div className="modal__body"><p>Solo elimínala si ya no tiene residentes asociados.</p><div className="modal__actions"><button className="button button--ghost" onClick={() => setDeleting(null)}>Cancelar</button><button className="button button--danger" disabled={busy} onClick={remove}>Eliminar</button></div></div></Modal>}
  </>
}
