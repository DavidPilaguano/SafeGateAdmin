import {
  ImageUp,
  Maximize2,
  Pencil,
  Plus,
  Shield,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import {
  Badge,
  EmptyState,
  Modal,
  PageHeading,
  SearchBox,
  UserAvatar,
} from "../components/ui";
import {
  createManagedUser,
  deleteManagedUser,
  toggleUserStatus,
  updateManagedUser,
  uploadUserPhoto,
  type ManagedUserInput,
} from "../lib/adminActions";
import { formatDate, label } from "../lib/format";
import type { ResidentialUnit, SafeUser } from "../lib/types";
import { useLiveCollection } from "../lib/useLiveData";

const emptyCreate: ManagedUserInput = {
  email: "",
  password: "",
  fullName: "",
  phone: "",
  documentId: "",
  role: "guardia",
  employeeId: "",
  shift: "Diurno",
};

export function UsersPage() {
  const {
    data: users,
    loading,
    error,
  } = useLiveCollection<SafeUser>("usuarios");
  const { data: units } = useLiveCollection<ResidentialUnit>("unidades");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("todos");
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [creating, setCreating] = useState<ManagedUserInput | null>(null);
  const [editing, setEditing] = useState<SafeUser | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [viewingPhoto, setViewingPhoto] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState<SafeUser | null>(null);
  const filtered = useMemo(
    () =>
      users.filter((user) => {
        const term = search.toLowerCase();
        return (
          (role === "todos" || user.rol === role) &&
          `${user.nombreCompleto} ${user.correo} ${user.documentoIdentidad || ""}`
            .toLowerCase()
            .includes(term)
        );
      }),
    [users, search, role],
  );

  async function run(
    id: string,
    action: () => Promise<unknown>,
    success: string,
  ) {
    setBusyId(id);
    setMessage("");
    try {
      await action();
      setMessage(success);
      setCreating(null);
      setEditing(null);
      setDeleting(null);
    } catch (cause) {
      setMessage(
        cause instanceof Error
          ? cause.message
          : "No se pudo completar la operación.",
      );
    } finally {
      setBusyId("");
    }
  }

  function submitCreate(event: FormEvent) {
    event.preventDefault();
    if (!creating) return;
    void run(
      "create",
      () => createManagedUser(creating),
      "Usuario creado correctamente.",
    );
  }

  function openEditor(user: SafeUser) {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview("");
    setEditing({ ...user });
  }

  function closeEditor() {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview("");
    setEditing(null);
  }

  function selectPhoto(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Selecciona una fotografía JPG, PNG o WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("La fotografía no puede superar los 5 MB.");
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setMessage("");
  }

  async function saveEditedUser() {
    if (!editing) return;
    await updateManagedUser(editing);
    if (photoFile) await uploadUserPhoto(editing.id, photoFile);
  }

  return (
    <>
      <PageHeading
        eyebrow="GESTIÓN DE CUENTAS"
        title="Usuarios y guardias"
        description="Crea, modifica, bloquea o elimina cuentas y asigna residencias."
        actions={
          <button
            className="button button--primary"
            onClick={() => setCreating({ ...emptyCreate })}
          >
            <Plus size={17} />
            Nuevo usuario
          </button>
        }
      />
      <section className="summary-strip">
        <Summary icon={<Users />} value={users.length} title="Total" />
        <Summary
          icon={<UserCog />}
          value={users.filter((u) => u.rol === "residente").length}
          title="Residentes"
        />
        <Summary
          icon={<Shield />}
          value={users.filter((u) => u.rol === "guardia").length}
          title="Guardias"
        />
      </section>
      <section className="card table-card">
        <div className="toolbar">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nombre, correo o documento…"
          />
          <div className="segmented">
            {["todos", "admin", "guardia", "residente"].map((item) => (
              <button
                key={item}
                className={role === item ? "active" : ""}
                onClick={() => setRole(item)}
              >
                {label(item)}
              </button>
            ))}
          </div>
        </div>
        {(message || error) && (
          <div
            className={
              error || message.includes("No se pudo")
                ? "notice notice--error"
                : "notice"
            }
          >
            {error || message}
          </div>
        )}
        {!loading && filtered.length === 0 ? (
          <EmptyState
            title="No encontramos usuarios"
            description="Prueba con otra búsqueda o crea una cuenta."
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Residencia</th>
                  <th>Estado</th>
                  <th>Último acceso</th>
                  <th className="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <UserAvatar
                          name={user.nombreCompleto}
                          photoUrl={user.fotoUrl}
                          soft
                        />
                        <div>
                          <strong>{user.nombreCompleto || "Sin nombre"}</strong>
                          <span>{user.correo}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge value={label(user.rol)} tone="info" />
                    </td>
                    <td>
                      {units.find((u) => u.id === user.unidadId)?.numero || "—"}
                    </td>
                    <td>
                      <Badge value={user.estado} />
                    </td>
                    <td>{formatDate(user.ultimoAccesoEn)}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-action"
                          title="Editar"
                          onClick={() => openEditor(user)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="button button--small button--soft"
                          disabled={busyId === user.id}
                          onClick={() =>
                            run(
                              user.id,
                              () => toggleUserStatus(user),
                              "Estado actualizado.",
                            )
                          }
                        >
                          {user.estado === "activo" ? "Desactivar" : "Activar"}
                        </button>
                        <button
                          className="icon-action icon-action--danger"
                          title="Eliminar"
                          onClick={() => setDeleting(user)}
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
        )}
      </section>
      {creating && (
        <Modal
          title="Crear usuario"
          subtitle="La cuenta podrá ingresar inmediatamente con la contraseña temporal."
          onClose={() => setCreating(null)}
        >
          <form className="modal__body" onSubmit={submitCreate}>
            <div className="form-grid">
              <Field label="Nombre completo">
                <input
                  required
                  value={creating.fullName}
                  onChange={(e) =>
                    setCreating({ ...creating, fullName: e.target.value })
                  }
                />
              </Field>
              <Field label="Rol">
                <select
                  value={creating.role}
                  onChange={(e) =>
                    setCreating({
                      ...creating,
                      role: e.target.value as ManagedUserInput["role"],
                    })
                  }
                >
                  <option value="guardia">Guardia</option>
                  <option value="residente">Residente</option>
                </select>
              </Field>
            </div>
            <Field label="Correo">
              <input
                type="email"
                required
                value={creating.email}
                onChange={(e) =>
                  setCreating({ ...creating, email: e.target.value })
                }
              />
            </Field>
            <Field label="Contraseña temporal (mínimo 10 caracteres)">
              <input
                type="password"
                minLength={10}
                required
                value={creating.password}
                onChange={(e) =>
                  setCreating({ ...creating, password: e.target.value })
                }
              />
            </Field>
            <div className="form-grid">
              <Field label="Teléfono">
                <input
                  value={creating.phone}
                  onChange={(e) =>
                    setCreating({ ...creating, phone: e.target.value })
                  }
                />
              </Field>
              <Field label="Documento">
                <input
                  value={creating.documentId}
                  onChange={(e) =>
                    setCreating({ ...creating, documentId: e.target.value })
                  }
                />
              </Field>
            </div>
            {creating.role === "guardia" && (
              <div className="form-grid">
                <Field label="Identificación laboral">
                  <input
                    value={creating.employeeId}
                    onChange={(e) =>
                      setCreating({ ...creating, employeeId: e.target.value })
                    }
                  />
                </Field>
                <Field label="Turno">
                  <select
                    value={creating.shift}
                    onChange={(e) =>
                      setCreating({ ...creating, shift: e.target.value })
                    }
                  >
                    <option>Diurno</option>
                    <option>Nocturno</option>
                    <option>Rotativo</option>
                  </select>
                </Field>
              </div>
            )}
            <ModalActions
              busy={busyId === "create"}
              onCancel={() => setCreating(null)}
              label="Crear cuenta"
            />
          </form>
        </Modal>
      )}
      {editing && (
        <Modal
          title="Editar usuario"
          subtitle={editing.correo}
          onClose={closeEditor}
        >
          <form
            className="modal__body"
            onSubmit={(e) => {
              e.preventDefault();
              void run(editing.id, saveEditedUser, "Usuario actualizado.");
            }}
          >
            <div className="user-edit-profile user-edit-profile--interactive">
              <button
                type="button"
                className="user-photo-button"
                disabled={!photoPreview && !editing.fotoUrl}
                aria-label="Ver fotografía ampliada"
                onClick={() => {
                  const url = photoPreview || editing.fotoUrl;
                  if (url)
                    setViewingPhoto({ url, name: editing.nombreCompleto });
                }}
              >
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt={`Vista previa de ${editing.nombreCompleto}`}
                  />
                ) : (
                  <UserAvatar
                    name={editing.nombreCompleto}
                    photoUrl={editing.fotoUrl}
                    large
                  />
                )}
                {(photoPreview || editing.fotoUrl) && (
                  <span>
                    <Maximize2 size={15} />
                  </span>
                )}
              </button>
              <div>
                <strong>{editing.nombreCompleto || "Sin nombre"}</strong>
                <span>
                  {editing.fotoUrl
                    ? "Fotografía registrada en SafeGate"
                    : "Este usuario todavía no registra una fotografía"}
                </span>
                <label className="button button--soft user-photo-upload">
                  <ImageUp size={15} />
                  {editing.fotoUrl ? "Cambiar fotografía" : "Subir fotografía"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => selectPhoto(event.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
            <Field label="Nombre completo">
              <input
                required
                value={editing.nombreCompleto}
                onChange={(e) =>
                  setEditing({ ...editing, nombreCompleto: e.target.value })
                }
              />
            </Field>
            <div className="form-grid">
              <Field label="Teléfono">
                <input
                  value={editing.telefono || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, telefono: e.target.value })
                  }
                />
              </Field>
              <Field label="Documento">
                <input
                  value={editing.documentoIdentidad || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      documentoIdentidad: e.target.value,
                    })
                  }
                />
              </Field>
            </div>
            <div className="form-grid">
              <Field label="Rol">
                <select
                  value={editing.rol}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      rol: e.target.value as SafeUser["rol"],
                    })
                  }
                >
                  <option value="admin">Administrador</option>
                  <option value="guardia">Guardia</option>
                  <option value="residente">Residente</option>
                </select>
              </Field>
              <Field label="Residencia">
                <select
                  value={editing.unidadId || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, unidadId: e.target.value })
                  }
                >
                  <option value="">Sin asignar</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.bloque ? `${u.bloque} · ` : ""}
                      {u.numero}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <ModalActions
              busy={busyId === editing.id}
              onCancel={closeEditor}
              label="Guardar cambios"
            />
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal
          title="Eliminar cuenta definitivamente"
          subtitle="Esta acción elimina la cuenta, su perfil y datos operativos asociados."
          onClose={() => setDeleting(null)}
        >
          <div className="modal__body">
            <div className="danger-panel">
              <strong>{deleting.nombreCompleto}</strong>
              <span>{deleting.correo}</span>
            </div>
            <p>
              Confirma que deseas eliminar esta cuenta. Los registros históricos
              de acceso se conservarán anonimizados.
            </p>
            <div className="modal__actions">
              <button
                className="button button--ghost"
                onClick={() => setDeleting(null)}
              >
                Cancelar
              </button>
              <button
                className="button button--danger"
                disabled={busyId === deleting.id}
                onClick={() =>
                  run(
                    deleting.id,
                    () => deleteManagedUser(deleting.id),
                    "Usuario eliminado.",
                  )
                }
              >
                {busyId === deleting.id
                  ? "Eliminando…"
                  : "Eliminar definitivamente"}
              </button>
            </div>
          </div>
        </Modal>
      )}
      {viewingPhoto && (
        <div
          className="photo-lightbox"
          role="presentation"
          onMouseDown={() => setViewingPhoto(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={`Fotografía de ${viewingPhoto.name}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <img
              src={viewingPhoto.url}
              alt={`Fotografía de ${viewingPhoto.name}`}
            />
            <div>
              <strong>{viewingPhoto.name}</strong>
              <button
                className="button button--soft"
                onClick={() => setViewingPhoto(null)}
              >
                Cerrar
              </button>
            </div>
          </section>
        </div>
      )}
    </>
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
function Field({
  label: text,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="field-label">{text}</label>
      {children}
    </div>
  );
}
function ModalActions({
  busy,
  onCancel,
  label: text,
}: {
  busy: boolean;
  onCancel: () => void;
  label: string;
}) {
  return (
    <div className="modal__actions">
      <button type="button" className="button button--ghost" onClick={onCancel}>
        Cancelar
      </button>
      <button className="button button--primary" disabled={busy}>
        {busy ? "Guardando…" : text}
      </button>
    </div>
  );
}
