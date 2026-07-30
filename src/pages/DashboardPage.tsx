import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Clock3,
  DoorOpen,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { Link } from "react-router-dom";
import { Badge, EmptyState, PageHeading } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import { formatDate, label, toDate } from "../lib/format";
import type {
  AccessLog,
  Invitation,
  RegistrationRequest,
  SafeUser,
  Visitor,
} from "../lib/types";
import { useLiveCollection } from "../lib/useLiveData";

function chartData(logs: AccessLog[]) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    const inDay = logs.filter((log) => {
      const value = toDate(log.fechaHoraServidor);
      return value && value >= date && value < next;
    });
    return {
      day: new Intl.DateTimeFormat("es-EC", { weekday: "short" })
        .format(date)
        .replace(".", ""),
      aprobados: inDay.filter((item) => item.resultado === "aprobado").length,
      rechazados: inDay.filter((item) => item.resultado === "rechazado").length,
    };
  });
}

export function DashboardPage() {
  const { profile } = useAuth();
  const users = useLiveCollection<SafeUser>("usuarios");
  const accesses = useLiveCollection<AccessLog>("accesos");
  const requests = useLiveCollection<RegistrationRequest>(
    "solicitudes_registro",
  );
  const visitors = useLiveCollection<Visitor>("visitantes");
  const invitations = useLiveCollection<Invitation>("invitaciones");
  const recentLogs = [...accesses.data]
    .sort(
      (a, b) =>
        (toDate(b.fechaHoraServidor)?.getTime() || 0) -
        (toDate(a.fechaHoraServidor)?.getTime() || 0),
    )
    .slice(0, 6);
  const pending = requests.data.filter(
    (item) => item.estado === "pendiente",
  ).length;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayLogs = accesses.data.filter(
    (item) =>
      (toDate(item.fechaHoraServidor)?.getTime() || 0) >= today.getTime(),
  );
  const approvedToday = todayLogs.filter(
    (item) => item.resultado === "aprobado",
  ).length;
  const activeInvitations = invitations.data.filter(
    (item) => item.estado === "activa",
  ).length;

  return (
    <>
      <PageHeading
        eyebrow="RESUMEN GENERAL"
        title={`Buenos días, ${profile?.nombreCompleto?.split(" ")[0] || "Admin"}`}
        description="Esto es lo que está ocurriendo hoy en SafeGate."
        actions={
          <div className="live-chip">
            <span className="live-dot" /> Datos en vivo
          </div>
        }
      />
      <section className="metric-grid">
        <Metric
          to="/usuarios"
          icon={<Users />}
          label="Usuarios registrados"
          value={users.data.length}
          detail={`${users.data.filter((u) => u.estado === "activo").length} activos`}
          trend="+"
        />
        <Metric
          to="/accesos"
          icon={<DoorOpen />}
          label="Accesos de hoy"
          value={todayLogs.length}
          detail={`${approvedToday} aprobados`}
          trend="+"
          blue
        />
        <Metric
          to="/visitantes"
          icon={<UserCheck />}
          label="Visitantes"
          value={visitors.data.length}
          detail={`${activeInvitations} invitaciones activas`}
          trend="+"
          violet
        />
        <Metric
          to="/solicitudes"
          icon={<Clock3 />}
          label="Solicitudes pendientes"
          value={pending}
          detail={pending ? "Requieren revisión" : "Todo al día"}
          trend={pending ? "!" : "✓"}
          amber
        />
      </section>
      <section className="dashboard-grid">
        <div className="card chart-card">
          <div className="card__header">
            <div>
              <span className="card__eyebrow">ACTIVIDAD SEMANAL</span>
              <h2>Flujo de accesos</h2>
            </div>
            <Badge value="Últimos 7 días" tone="info" />
          </div>
          <div className="chart-legend">
            <span>
              <i className="dot dot--green" />
              Aprobados
            </span>
            <span>
              <i className="dot dot--red" />
              Rechazados
            </span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData(accesses.data)}
                margin={{ top: 8, right: 8, left: -28, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#087c72" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#087c72" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#e8efed"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#71807e", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 14,
                    border: "1px solid #dfe9e6",
                    boxShadow: "0 12px 30px rgba(16,53,51,.12)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="aprobados"
                  stroke="#087c72"
                  strokeWidth={3}
                  fill="url(#greenFill)"
                />
                <Area
                  type="monotone"
                  dataKey="rechazados"
                  stroke="#dc5b60"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card status-card">
          <div className="card__header">
            <div>
              <span className="card__eyebrow">ESTADO DEL SISTEMA</span>
              <h2>Servicios</h2>
            </div>
            <ShieldCheck className="text-green" />
          </div>
          <StatusRow
            title="Firebase Authentication"
            text="Control de sesiones"
          />
          <StatusRow
            title="Cloud Firestore"
            text="Base de datos en tiempo real"
          />
          <StatusRow
            title="Control de accesos"
            text="Reglas de seguridad activas"
          />
          <div className="system-health">
            <div>
              <span>Disponibilidad</span>
              <strong>Operativo</strong>
            </div>
            <div className="health-bar">
              <span />
            </div>
          </div>
        </div>
      </section>
      <section className="card table-card">
        <div className="card__header">
          <div>
            <span className="card__eyebrow">ÚLTIMOS MOVIMIENTOS</span>
            <h2>Actividad reciente</h2>
          </div>
          <Link to="/accesos" className="text-link">
            Ver historial completo →
          </Link>
        </div>
        {recentLogs.length === 0 ? (
          <EmptyState
            title="Sin movimientos"
            description="Los accesos aparecerán aquí en tiempo real."
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Movimiento</th>
                  <th>Método</th>
                  <th>Resultado</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div className="movement">
                        <span
                          className={`movement__icon movement__icon--${log.tipo}`}
                        >
                          {log.tipo === "salida" ? (
                            <ArrowUpRight size={17} />
                          ) : (
                            <ArrowDownRight size={17} />
                          )}
                        </span>
                        <div>
                          <strong>{label(log.tipo)}</strong>
                          <span>{log.motivo || "Registro de acceso"}</span>
                        </div>
                      </div>
                    </td>
                    <td>{label(log.metodoValidacion)}</td>
                    <td>
                      <Badge value={log.resultado} />
                    </td>
                    <td>{formatDate(log.fechaHoraServidor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function Metric({
  to,
  icon,
  label: title,
  value,
  detail,
  trend,
  blue,
  violet,
  amber,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  value: number;
  detail: string;
  trend: string;
  blue?: boolean;
  violet?: boolean;
  amber?: boolean;
}) {
  const tone = blue ? "blue" : violet ? "violet" : amber ? "amber" : "green";
  return (
    <Link
      to={to}
      className="metric-card metric-card--link"
      aria-label={`${title}: ${value}. Abrir sección`}
    >
      <div className={`metric-card__icon metric-card__icon--${tone}`}>
        {icon}
      </div>
      <div className="metric-card__top">
        <span>{title}</span>
        <i>{trend}</i>
      </div>
      <strong className="metric-card__value">{value}</strong>
      <p>{detail}</p>
    </Link>
  );
}

function StatusRow({ title, text }: { title: string; text: string }) {
  return (
    <div className="status-row">
      <span className="status-row__icon">
        <Activity size={17} />
      </span>
      <div>
        <strong>{title}</strong>
        <span>{text}</span>
      </div>
      <Badge value="Operativo" tone="success" />
    </div>
  );
}
