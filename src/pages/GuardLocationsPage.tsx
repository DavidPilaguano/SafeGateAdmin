import {
  Clock3,
  ExternalLink,
  LocateFixed,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { divIcon, latLngBounds } from "leaflet";
import { useEffect, useMemo } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Badge, EmptyState, PageHeading, UserAvatar } from "../components/ui";
import { formatDate, toDate } from "../lib/format";
import type { GuardLocation, SafeUser } from "../lib/types";
import { useLiveCollection } from "../lib/useLiveData";

type GuardRow = { guard: SafeUser; location?: GuardLocation };

export function GuardLocationsPage() {
  const locations = useLiveCollection<GuardLocation>("ubicaciones_guardias");
  const users = useLiveCollection<SafeUser>("usuarios");
  const guards = useMemo(
    () => users.data.filter((user) => user.rol === "guardia"),
    [users.data],
  );
  const rows = useMemo<GuardRow[]>(
    () =>
      guards
        .map((guard) => ({
          guard,
          location: locations.data.find(
            (item) => item.guardiaUid === guard.uid || item.id === guard.uid,
          ),
        }))
        .sort(
          (a, b) =>
            Number(Boolean(b.location?.turnoActivo)) -
            Number(Boolean(a.location?.turnoActivo)),
        ),
    [guards, locations.data],
  );
  const locatedRows = rows.filter(({ location }) => hasCoordinates(location));
  const activeCount = rows.filter(
    ({ location }) => location?.turnoActivo && isRecent(location.actualizadaEn),
  ).length;

  return (
    <>
      <PageHeading
        eyebrow="CONTROL DE TURNOS"
        title="Ubicación de guardias"
        description="Consulta en el mapa la posición compartida por cada guardia y abre su marcador para ver toda la información del turno."
        actions={
          <span className="live-chip">
            <span className="live-dot" />
            {activeCount} en línea
          </span>
        }
      />
      {(locations.error || users.error) && (
        <div className="notice notice--error">
          {locations.error || users.error}
        </div>
      )}
      {!locations.loading && !users.loading && rows.length === 0 ? (
        <EmptyState
          title="No hay guardias registrados"
          description="Los guardias aparecerán aquí cuando tengan una cuenta activa."
        />
      ) : (
        <>
          <section className="card guards-live-map-card">
            <header>
              <div>
                <span className="eyebrow">MAPA EN TIEMPO REAL</span>
                <h2>Posición del personal de guardia</h2>
                <p>
                  El nombre permanece visible sobre cada marcador. Pulsa el
                  muñeco para desplegar sus datos.
                </p>
              </div>
              <div className="guards-map-legend">
                <span>
                  <i className="guard-legend-dot guard-legend-dot--online" />
                  En turno
                </span>
                <span>
                  <i className="guard-legend-dot" />
                  Sin señal o fuera de turno
                </span>
              </div>
            </header>
            {locatedRows.length ? (
              <div className="guards-live-map">
                <MapContainer
                  center={[
                    locatedRows[0].location!.latitud!,
                    locatedRows[0].location!.longitud!,
                  ]}
                  zoom={16}
                  scrollWheelZoom
                  className="guards-leaflet-map"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <FitGuardMarkers rows={locatedRows} />
                  {locatedRows.map((row) => (
                    <GuardMarker key={row.guard.id} row={row} />
                  ))}
                </MapContainer>
              </div>
            ) : (
              <div className="guards-map-empty">
                <MapPin />
                <strong>Aún no hay ubicaciones para mostrar</strong>
                <span>
                  El mapa se activará cuando un guardia inicie su turno y
                  comparta su ubicación.
                </span>
              </div>
            )}
          </section>
          <div className="guard-location-grid">
            {rows.map((row) => (
              <GuardCard key={row.guard.id} row={row} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

function GuardMarker({ row: { guard, location } }: { row: GuardRow }) {
  if (!hasCoordinates(location)) return null;
  const online = Boolean(
    location.turnoActivo && isRecent(location.actualizadaEn),
  );
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${location.latitud},${location.longitud}`;
  const icon = divIcon({
    className: "guard-map-div-icon",
    html: `<div class="guard-person-marker ${online ? "guard-person-marker--online" : ""}"><span class="guard-person-head"></span><span class="guard-person-body"></span><i></i></div>`,
    iconSize: [42, 50],
    iconAnchor: [21, 46],
    popupAnchor: [0, -46],
    tooltipAnchor: [0, -48],
  });
  return (
    <Marker position={[location.latitud!, location.longitud!]} icon={icon}>
      <Tooltip
        permanent
        direction="top"
        className="guard-name-tooltip"
        opacity={1}
      >
        {guard.nombreCompleto || "Guardia"}
      </Tooltip>
      <Popup className="guard-map-popup" minWidth={290}>
        <div className="guard-popup-profile">
          <UserAvatar
            name={guard.nombreCompleto}
            photoUrl={guard.fotoUrl}
            large
          />
          <div>
            <strong>{guard.nombreCompleto || "Guardia"}</strong>
            <span>{guard.correo}</span>
            <Badge
              value={
                online
                  ? "En turno"
                  : location.turnoActivo
                    ? "Sin señal"
                    : "Fuera de turno"
              }
              tone={
                online ? "success" : location.turnoActivo ? "warning" : "info"
              }
            />
          </div>
        </div>
        <div className="guard-popup-data">
          <PopupDatum
            label="Última actualización"
            value={formatDate(location.actualizadaEn)}
          />
          <PopupDatum
            label="Precisión"
            value={
              location.precisionMetros != null
                ? `${Math.round(location.precisionMetros)} m`
                : "Sin registro"
            }
          />
          <PopupDatum
            label="Turno iniciado"
            value={formatDate(location.turnoIniciadoEn)}
          />
          <PopupDatum
            label="Coordenadas"
            value={`${location.latitud!.toFixed(6)}, ${location.longitud!.toFixed(6)}`}
          />
          {location.velocidadMps != null && (
            <PopupDatum
              label="Velocidad"
              value={`${Math.round(location.velocidadMps * 3.6)} km/h`}
            />
          )}
        </div>
        <a
          className="button button--primary button--full"
          href={mapUrl}
          target="_blank"
          rel="noreferrer"
        >
          <MapPin size={15} />
          Abrir en Google Maps
          <ExternalLink size={13} />
        </a>
      </Popup>
    </Marker>
  );
}

function FitGuardMarkers({ rows }: { rows: GuardRow[] }) {
  const map = useMap();
  const signature = rows
    .map(
      ({ guard, location }) =>
        `${guard.id}:${location!.latitud!.toFixed(4)}:${location!.longitud!.toFixed(4)}`,
    )
    .join("|");
  useEffect(() => {
    const bounds = latLngBounds(
      rows.map(
        ({ location }) =>
          [location!.latitud!, location!.longitud!] as [number, number],
      ),
    );
    if (rows.length === 1) map.setView(bounds.getCenter(), 17);
    else map.fitBounds(bounds, { padding: [70, 70], maxZoom: 17 });
  }, [map, signature, rows]);
  return null;
}

function GuardCard({ row: { guard, location } }: { row: GuardRow }) {
  const online = Boolean(
    location?.turnoActivo && isRecent(location.actualizadaEn),
  );
  const coordinates = hasCoordinates(location);
  const mapUrl = coordinates
    ? `https://www.google.com/maps/search/?api=1&query=${location.latitud},${location.longitud}`
    : "";
  return (
    <article className="card guard-location-card">
      <header>
        <div className="user-cell">
          <UserAvatar
            name={guard.nombreCompleto}
            photoUrl={guard.fotoUrl}
            soft
          />
          <div>
            <strong>{guard.nombreCompleto || "Guardia"}</strong>
            <span>{guard.correo}</span>
          </div>
        </div>
        <Badge
          value={
            online
              ? "En turno"
              : location?.turnoActivo
                ? "Sin señal"
                : "Fuera de turno"
          }
          tone={online ? "success" : location?.turnoActivo ? "warning" : "info"}
        />
      </header>
      <div className="guard-location-card__data">
        <LocationDatum
          icon={<Clock3 />}
          label="Última actualización"
          value={formatDate(location?.actualizadaEn)}
        />
        <LocationDatum
          icon={<LocateFixed />}
          label="Precisión"
          value={
            location?.precisionMetros != null
              ? `${Math.round(location.precisionMetros)} m`
              : "Sin registro"
          }
        />
        <LocationDatum
          icon={<ShieldCheck />}
          label="Turno iniciado"
          value={formatDate(location?.turnoIniciadoEn)}
        />
        <LocationDatum
          icon={<MapPin />}
          label="Coordenadas"
          value={
            coordinates
              ? `${location.latitud!.toFixed(6)}, ${location.longitud!.toFixed(6)}`
              : "Sin ubicación"
          }
        />
      </div>
      {coordinates ? (
        <a
          className="button button--primary guard-location-card__map"
          href={mapUrl}
          target="_blank"
          rel="noreferrer"
        >
          <MapPin size={16} />
          Ver ubicación en mapa externo
          <ExternalLink size={14} />
        </a>
      ) : (
        <div className="guard-location-card__empty">
          El guardia todavía no ha compartido una ubicación.
        </div>
      )}
    </article>
  );
}

function hasCoordinates(
  location?: GuardLocation,
): location is GuardLocation & { latitud: number; longitud: number } {
  return (
    typeof location?.latitud === "number" &&
    typeof location?.longitud === "number" &&
    Number.isFinite(location.latitud) &&
    Number.isFinite(location.longitud)
  );
}
function isRecent(value: GuardLocation["actualizadaEn"]) {
  const date = toDate(value);
  return Boolean(date && Date.now() - date.getTime() < 2 * 60 * 1000);
}
function LocationDatum({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="guard-location-datum">
      <span>{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}
function PopupDatum({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
