import { Bell, CheckCheck, Inbox } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { markAllNotificationsRead, markNotificationRead } from '../lib/adminActions'
import { formatDate } from '../lib/format'
import type { AdminNotification } from '../lib/types'
import { useLiveCollection } from '../lib/useLiveData'

export function NotificationCenter() {
  const { data: notifications, error } = useLiveCollection<AdminNotification>('notificaciones')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const ordered = useMemo(() => [...notifications].sort((a, b) => toMillis(b.enviadaEn) - toMillis(a.enviadaEn)).slice(0, 30), [notifications])
  const unread = ordered.filter((item) => !item.leida)

  useEffect(() => {
    function close(event: MouseEvent) {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  async function read(item: AdminNotification) {
    if (!item.leida) await markNotificationRead(item.id)
  }

  async function readAll() {
    setBusy(true)
    try { await markAllNotificationsRead(unread.map((item) => item.id)) }
    finally { setBusy(false) }
  }

  return <div className="notification-center" ref={root}>
    <button className={`icon-button notification-button ${open ? 'notification-button--active' : ''}`} aria-label="Notificaciones" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      <Bell size={19}/>{unread.length > 0 && <b>{unread.length > 9 ? '9+' : unread.length}</b>}
    </button>
    {open && <section className="notification-popover">
      <header><div><strong>Notificaciones</strong><span>{unread.length ? `${unread.length} sin leer` : 'Todo está al día'}</span></div>{unread.length > 0 && <button disabled={busy} onClick={readAll}><CheckCheck size={15}/>Marcar todas</button>}</header>
      <div className="notification-list">
        {error ? <div className="notification-empty">{error}</div> : ordered.length === 0 ? <div className="notification-empty"><Inbox/><strong>Sin notificaciones</strong><span>Las novedades operativas aparecerán aquí.</span></div> : ordered.map((item) => <button key={item.id} className={`notification-item ${item.leida ? '' : 'notification-item--unread'}`} onClick={() => void read(item)}>
          <span className="notification-item__icon"><Bell size={15}/></span><span><strong>{item.titulo || 'Notificación'}</strong><small>{item.mensaje || 'Sin detalle'}</small><time>{formatDate(item.enviadaEn)}</time></span>{!item.leida && <i/>}
        </button>)}
      </div>
    </section>}
  </div>
}

function toMillis(value: AdminNotification['enviadaEn']) {
  if (!value) return 0
  if (typeof value === 'object' && 'toMillis' in value) return value.toMillis()
  return new Date(value as string | Date).getTime() || 0
}
