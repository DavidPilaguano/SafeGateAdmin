import {
  Ban,
  CheckCircle2,
  TicketCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Badge,
  EmptyState,
  PageHeading,
  SearchBox,
  UserAvatar,
} from "../components/ui";
import {
  deleteInvitation,
  deleteVisitor,
  toggleVisitorRestriction,
} from "../lib/adminActions";
import { formatDate } from "../lib/format";
import type { Invitation, Visitor } from "../lib/types";
import { useLiveCollection } from "../lib/useLiveData";

export function VisitorsPage() {
  const visitorsData = useLiveCollection<Visitor>("visitantes"),
    invitationsData = useLiveCollection<Invitation>("invitaciones");
  const [tab, setTab] = useState<"visitantes" | "invitaciones">("visitantes"),
    [search, setSearch] = useState(""),
    [busy, setBusy] = useState(""),
    [message, setMessage] = useState("");
  const visitors = useMemo(
    () =>
      visitorsData.data.filter((v) =>
        `${v.nombreCompleto || ""} ${v.documentoIdentidad || ""}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [visitorsData.data, search],
  );
  async function run(id: string, fn: () => Promise<void>, ok: string) {
    setBusy(id);
    setMessage("");
    try {
      await fn();
      setMessage(ok);
    } catch {
      setMessage("No se pudo completar la operación.");
    } finally {
      setBusy("");
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="OPERACIÓN RESIDENCIAL"
        title="Visitantes e invitaciones"
        description="Supervisa personas autorizadas, restricciones y vigencia de invitaciones."
      />
      <section className="summary-strip">
        <Summary
          icon={<UserRound />}
          value={visitorsData.data.length}
          title="Visitantes"
        />
        <Summary
          icon={<Ban />}
          value={visitorsData.data.filter((v) => v.restringido).length}
          title="Restringidos"
        />
        <Summary
          icon={<TicketCheck />}
          value={
            invitationsData.data.filter((i) => i.estado === "activa").length
          }
          title="Invitaciones activas"
        />
      </section>
      <section className="card table-card">
        <div className="toolbar">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Buscar visitante…"
          />
          <div className="segmented">
            <button
              className={tab === "visitantes" ? "active" : ""}
              onClick={() => setTab("visitantes")}
            >
              Visitantes
            </button>
            <button
              className={tab === "invitaciones" ? "active" : ""}
              onClick={() => setTab("invitaciones")}
            >
              Invitaciones
            </button>
          </div>
        </div>
        {message && (
          <div
            className={
              message.startsWith("No") ? "notice notice--error" : "notice"
            }
          >
            {message}
          </div>
        )}
        {tab === "visitantes" ? (
          <VisitorsTable
            rows={visitors}
            busy={busy}
            onToggle={(v) =>
              run(
                v.id,
                () => toggleVisitorRestriction(v.id, !v.restringido),
                v.restringido
                  ? "Visitante habilitado."
                  : "Visitante restringido.",
              )
            }
            onDelete={(v) =>
              run(v.id, () => deleteVisitor(v.id), "Visitante eliminado.")
            }
          />
        ) : (
          <InvitationsTable
            rows={invitationsData.data}
            visitors={visitorsData.data}
            busy={busy}
            onDelete={(i) =>
              run(i.id, () => deleteInvitation(i.id), "Invitación eliminada.")
            }
          />
        )}
      </section>
    </>
  );
}
function VisitorsTable({
  rows,
  busy,
  onToggle,
  onDelete,
}: {
  rows: Visitor[];
  busy: string;
  onToggle: (v: Visitor) => void;
  onDelete: (v: Visitor) => void;
}) {
  if (!rows.length)
    return (
      <EmptyState
        title="Sin visitantes"
        description="Los visitantes registrados aparecerán aquí."
      />
    );
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Visitante</th>
            <th>Documento</th>
            <th>Teléfono</th>
            <th>Estado</th>
            <th className="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((v) => (
            <tr key={v.id}>
              <td>
                <div className="user-cell">
                  <UserAvatar
                    name={v.nombreCompleto}
                    photoUrl={v.fotoUrl}
                    soft
                  />
                  <strong>{v.nombreCompleto || "Sin nombre"}</strong>
                </div>
              </td>
              <td>{v.documentoIdentidad || "—"}</td>
              <td>{v.telefono || "—"}</td>
              <td>
                <Badge
                  value={v.restringido ? "restringido" : v.estado || "activo"}
                />
              </td>
              <td>
                <div className="row-actions">
                  <button
                    className="button button--small button--soft"
                    disabled={busy === v.id}
                    onClick={() => onToggle(v)}
                  >
                    {v.restringido ? (
                      <>
                        <CheckCircle2 size={15} />
                        Habilitar
                      </>
                    ) : (
                      <>
                        <Ban size={15} />
                        Restringir
                      </>
                    )}
                  </button>
                  <button
                    className="icon-action icon-action--danger"
                    onClick={() => onDelete(v)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function InvitationsTable({
  rows,
  visitors,
  busy,
  onDelete,
}: {
  rows: Invitation[];
  visitors: Visitor[];
  busy: string;
  onDelete: (i: Invitation) => void;
}) {
  if (!rows.length)
    return (
      <EmptyState
        title="Sin invitaciones"
        description="Las invitaciones emitidas aparecerán aquí."
      />
    );
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Visitante</th>
            <th>Tipo</th>
            <th>Vigencia</th>
            <th>Estado</th>
            <th className="text-right">Acción</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((i) => (
            <tr key={i.id}>
              <td>
                {visitors.find((v) => v.id === i.visitanteId)?.nombreCompleto ||
                  i.visitanteId ||
                  "—"}
              </td>
              <td>{i.tipo || "Visita"}</td>
              <td>
                {formatDate(i.inicioEn)} — {formatDate(i.finEn)}
              </td>
              <td>
                <Badge value={i.estado} />
              </td>
              <td className="text-right">
                <button
                  className="icon-action icon-action--danger"
                  disabled={busy === i.id}
                  onClick={() => onDelete(i)}
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Summary({
  icon,
  value,
  title,
}: {
  icon: React.ReactNode;
  value: number;
  title: string;
}) {
  return (
    <div className="summary-item">
      <span>{icon}</span>
      <div>
        <strong>{value}</strong>
        <small>{title}</small>
      </div>
    </div>
  );
}
