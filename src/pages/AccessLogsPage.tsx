import { Download, Filter } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge, EmptyState, PageHeading, SearchBox } from '../components/ui'
import { formatDate, label, toDate } from '../lib/format'
import type { AccessLog } from '../lib/types'
import { useLiveCollection } from '../lib/useLiveData'

export function AccessLogsPage() {
  const { data: logs, error } = useLiveCollection<AccessLog>('accesos')
  const [search, setSearch] = useState('')
  const [result, setResult] = useState('todos')
  const sorted = useMemo(() => [...logs].sort((a, b) => (toDate(b.fechaHoraServidor)?.getTime() || 0) - (toDate(a.fechaHoraServidor)?.getTime() || 0)).filter((item) => (result === 'todos' || item.resultado === result) && `${item.tipo} ${item.resultado} ${item.motivo} ${item.guardiaId}`.toLowerCase().includes(search.toLowerCase())), [logs, result, search])

  function exportCsv() {
    const rows = [['Fecha', 'Tipo', 'Resultado', 'Método', 'Motivo'], ...sorted.map((item) => [formatDate(item.fechaHoraServidor), item.tipo, item.resultado, item.metodoValidacion || '', item.motivo || ''])]
    const blob = new Blob([rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `accesos-safegate-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); URL.revokeObjectURL(link.href)
  }

  return (
    <>
      <PageHeading eyebrow="SEGURIDAD" title="Historial de accesos" description="Trazabilidad completa de entradas, salidas e intentos rechazados." actions={<button className="button button--soft" onClick={exportCsv}><Download size={17}/>Exportar CSV</button>} />
      <section className="card table-card">
        <div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Buscar en registros…"/><label className="select-control"><Filter size={17}/><select value={result} onChange={(event) => setResult(event.target.value)}><option value="todos">Todos los resultados</option><option value="aprobado">Aprobados</option><option value="rechazado">Rechazados</option><option value="indeterminado">Indeterminados</option></select></label></div>
        {error && <div className="notice notice--error">{error}</div>}
        {sorted.length === 0 ? <EmptyState title="Sin registros" description="No hay accesos que coincidan con los filtros."/> : <div className="table-scroll"><table><thead><tr><th>Fecha y hora</th><th>Tipo</th><th>Resultado</th><th>Método</th><th>Detalle</th></tr></thead><tbody>{sorted.map((item) => <tr key={item.id}><td>{formatDate(item.fechaHoraServidor)}</td><td><strong>{label(item.tipo)}</strong></td><td><Badge value={item.resultado}/></td><td>{label(item.metodoValidacion)}</td><td className="cell-detail">{item.motivo || 'Sin observaciones'}</td></tr>)}</tbody></table></div>}
      </section>
    </>
  )
}
