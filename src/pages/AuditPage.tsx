import { FileCheck2, Filter } from 'lucide-react'
import { useState } from 'react'
import { Badge, EmptyState, PageHeading, SearchBox } from '../components/ui'
import { formatDate, label, toDate } from '../lib/format'
import type { AuditEvent } from '../lib/types'
import { useLiveCollection } from '../lib/useLiveData'

export function AuditPage() {
  const { data: events, error } = useLiveCollection<AuditEvent>('auditoria')
  const [search, setSearch] = useState('')
  const [entity, setEntity] = useState('todas')
  const entities = [...new Set(events.map((item) => item.entidad).filter(Boolean))]
  const filtered = [...events]
    .sort((a, b) => (toDate(b.fechaHoraServidor)?.getTime() || 0) - (toDate(a.fechaHoraServidor)?.getTime() || 0))
    .filter((item) => (entity === 'todas' || item.entidad === entity) && `${item.accion} ${item.entidad} ${item.entidadId} ${item.usuarioId}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <>
      <PageHeading eyebrow="TRAZABILIDAD" title="Auditoría del sistema" description="Registro inmutable de acciones administrativas y eventos sensibles." actions={<div className="secure-chip"><FileCheck2 size={17}/>Solo lectura</div>} />
      <section className="card table-card">
        <div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Buscar acción o entidad…"/><label className="select-control"><Filter size={17}/><select value={entity} onChange={(event) => setEntity(event.target.value)}><option value="todas">Todas las entidades</option>{entities.map((item) => <option key={item} value={item}>{label(item)}</option>)}</select></label></div>
        {error && <div className="notice notice--error">{error}</div>}
        {filtered.length === 0 ? <EmptyState title="Sin eventos" description="Los eventos auditables aparecerán aquí."/> : <div className="audit-list">{filtered.map((item) => <article className="audit-item" key={item.id}><div className="audit-item__line"><span/></div><div className="audit-item__body"><div className="audit-item__title"><strong>{label(item.accion)}</strong><Badge value={item.resultado}/></div><p>{label(item.entidad)} · {item.entidadId || 'Sin identificador'}</p><div><span>{formatDate(item.fechaHoraServidor)}</span><code>{item.usuarioId?.slice(0, 12) || 'sistema'}</code></div></div></article>)}</div>}
      </section>
    </>
  )
}
