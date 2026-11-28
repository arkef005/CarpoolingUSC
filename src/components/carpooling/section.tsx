// Pantallas de listas (viajes, solicitudes, reservas, historial, notificaciones) según el rol activo.
import { useState } from "react";
import { CarFront, Inbox, Star, Bell, ShieldCheck } from "lucide-react";
import { Select, SelectItem, Input } from "@heroui/react";
import { Link } from "@tanstack/react-router";
import { Reports } from "./reports";
import { ReservationActions } from "./reservation-actions";
import { Button } from "./controls";
import { movilidadService } from "@/services/movilidadService";
import { AppShell } from "./shell";
import { useApp } from "./context";
import { Journey, Status } from "./journey";
import { fecha, hora } from "@/domain/format";
import {
  viajesVisibles,
  reservasDelUsuario,
  viajesDelUsuario,
  notificacionesDelUsuario,
} from "@/services/selectors";
import type { Rol } from "@/domain/types";

export type SectionKind =
  | "viajes"
  | "solicitudes"
  | "buscar"
  | "reservas"
  | "incidentes"
  | "auditoria"
  | "perfil"
  | "historial"
  | "notificaciones";
const settings: Record<SectionKind, { title: string; subtitle: string; roles?: Rol[] }> = {
  viajes: {
    title: "Mis viajes",
    subtitle: "Tus rutas y tu comunidad, en un solo lugar.",
    roles: ["CONDUCTOR"],
  },
  solicitudes: {
    title: "Solicitudes pendientes",
    subtitle: "Compañeros que quieren compartir tu camino.",
    roles: ["CONDUCTOR"],
  },
  buscar: {
    title: "Viajes disponibles",
    subtitle: "Encuentra compañeros con tu mismo destino.",
    roles: ["PASAJERO"],
  },
  reservas: {
    title: "Mis reservas",
    subtitle: "Tus próximos encuentros, tus caminos compartidos.",
    roles: ["PASAJERO"],
  },
  incidentes: {
    title: "Reportes",
    subtitle: "El bienestar de la comunidad es nuestra prioridad.",
    roles: ["ADMINISTRADOR"],
  },
  auditoria: {
    title: "Registro de auditoría",
    subtitle: "Actividad y seguimiento de la comunidad.",
    roles: ["ADMINISTRADOR"],
  },
  perfil: { title: "Mi perfil", subtitle: "Tu identidad dentro de la comunidad USC." },
  historial: { title: "Historial", subtitle: "Los caminos que hemos compartido." },
  notificaciones: { title: "Notificaciones", subtitle: "Mantente al día con tu comunidad." },
};
export function SectionPage({ kind }: { kind: SectionKind }) {
  const { datos } = useApp();
  const [filter, setFilter] = useState("TODOS");
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [error, setError] = useState("");
  const config = settings[kind];
  const usuario = datos.usuarios.find((u) => u.idUsuario === datos.sesion?.idUsuario);
  const rol = datos.sesion?.rol ?? "PASAJERO";
  const propios = viajesDelUsuario(datos);
  const ownIds = new Set(propios.map((v) => v.idViaje));
  const reservas =
    kind === "solicitudes"
      ? datos.reservas.filter(
          (r) => ownIds.has(r.idViaje) && r.estado === "PENDIENTE" && !r.enColaEspera,
        )
      : reservasDelUsuario(datos);
  const viajes =
    kind === "historial"
      ? rol === "CONDUCTOR"
        ? propios
        : datos.viajes.filter((v) => reservas.some((r) => r.idViaje === v.idViaje))
      : viajesVisibles(datos, rol);
  const filtered = viajes.filter(
    (v) =>
      (filter === "TODOS" || v.estado === filter) &&
      (kind !== "buscar" ||
        (v.origen.toLowerCase().includes(origen.toLowerCase()) &&
          v.destino.toLowerCase().includes(destino.toLowerCase()) &&
          new Date(v.fechaHoraSalida) > new Date())),
  );
  return (
    <AppShell {...(config.roles ? { roles: config.roles } : {})}>
      <div className="page-top">
        <div>
          <h1>{config.title}</h1>
          <p>{config.subtitle}</p>
        </div>
        {kind === "viajes" && (
          <Link to="/conductor/publicar" className="cover-link">
            Publicar viaje →
          </Link>
        )}
      </div>
      {(kind === "viajes" || kind === "buscar" || kind === "historial") && (
        <>
          <div className="filters">
            {kind === "buscar" && (
              <div className="search-fields">
                <Input label="Origen" value={origen} onValueChange={setOrigen} variant="bordered" />
                <Input
                  label="Destino"
                  value={destino}
                  onValueChange={setDestino}
                  variant="bordered"
                />
              </div>
            )}
            <Select
              label="Estado del viaje"
              selectedKeys={[filter]}
              onSelectionChange={(keys) => setFilter(String(Array.from(keys)[0] ?? "TODOS"))}
              className="max-w-xs"
              size="sm"
              variant="bordered"
            >
              {["TODOS", "PROGRAMADO", "LLENO", "EN_CURSO", "COMPLETADO", "CANCELADO"].map(
                (value) => (
                  <SelectItem key={value}>
                    {value === "TODOS"
                      ? "Todos los estados"
                      : {
                          PROGRAMADO: "Programado",
                          LLENO: "Lleno",
                          EN_CURSO: "En curso",
                          COMPLETADO: "Completado",
                          CANCELADO: "Cancelado",
                        }[value]}
                  </SelectItem>
                ),
              )}
            </Select>
          </div>
          <div className="list-grid">
            {filtered.map((v) => (
              <Journey key={v.idViaje} viaje={v} />
            ))}
          </div>
          {filtered.length === 0 && <Empty title="No hay viajes en este estado" />}
        </>
      )}
      {(kind === "reservas" || kind === "solicitudes") && (
        <>
          <div className="journey-list">
            {reservas.map((r) => {
              const viaje = datos.viajes.find((v) => v.idViaje === r.idViaje);
              const pasajero = datos.usuarios.find((u) => u.idUsuario === r.idUsuario);
              return (
                <article className="journey-card" key={r.idReserva}>
                  <div className="journey-top">
                    <strong>
                      {kind === "solicitudes"
                        ? `${pasajero?.nombre} ${pasajero?.apellido}`
                        : viaje?.origen}
                    </strong>
                    <Status value={r.estado} />
                  </div>
                  <p>
                    {viaje?.origen} → {viaje?.destino}
                  </p>
                  <div className="journey-meta">
                    <span>{viaje ? fecha(viaje.fechaHoraSalida) : ""}</span>
                    <span>{viaje ? hora(viaje.fechaHoraSalida) : ""}</span>
                    <span>
                      {r.asientosSolicitados} {r.asientosSolicitados === 1 ? "asiento" : "asientos"}
                    </span>
                    {r.enColaEspera && <span>En cola de espera</span>}
                  </div>
                  {kind === "solicitudes" && <ReservationActions idReserva={r.idReserva} />}
                </article>
              );
            })}
          </div>
          {reservas.length === 0 && (
            <Empty
              title={
                kind === "solicitudes" ? "No hay solicitudes pendientes" : "Aún no tienes reservas"
              }
            />
          )}
        </>
      )}
      {kind === "historial" && (
        <section className="history-reports">
          <h2>Historial de reportes</h2>
          <Reports />
        </section>
      )}
      {kind === "perfil" && usuario && (
        <div className="profile-layout">
          <section className="profile-summary">
            <span className="avatar large">
              {usuario.nombre.charAt(0)}
              {usuario.apellido.charAt(0)}
            </span>
            <h2>
              {usuario.nombre} {usuario.apellido}
            </h2>
            <p>{usuario.rolInstitucional}</p>
            <span className="rating">
              <Star size={16} />
              {usuario.reputacion} / 5
            </span>
          </section>
          <section>
            <dl className="data-grid">
              <div>
                <dt>Correo institucional</dt>
                <dd>{usuario.correoInstitucional}</dd>
              </div>
              <div>
                <dt>Carné</dt>
                <dd>{usuario.carne}</dd>
              </div>
              <div>
                <dt>Estado de cuenta</dt>
                <dd>
                  <Status value={usuario.estadoCuenta} />
                </dd>
              </div>
              <div>
                <dt>Identidad</dt>
                <dd className="flex items-center gap-2">
                  <ShieldCheck size={16} />
                  {usuario.identidadVerificada ? "Verificada" : "Pendiente"}
                </dd>
              </div>
            </dl>
            {datos.vehiculos
              .filter((v) => v.idUsuario === usuario.idUsuario)
              .map((v) => (
                <div className="vehicle-row" key={v.placa}>
                  <CarFront size={36} />
                  <div>
                    <h3>
                      {v.marca} {v.modelo}
                    </h3>
                    <strong>{v.placa}</strong>
                    <p>
                      {v.capacidadPasajeros} pasajeros · {v.rendimientoKmGal} km por galón
                    </p>
                  </div>
                </div>
              ))}
          </section>
        </div>
      )}
      {kind === "notificaciones" && (
        <>
          <div className="journey-list">
            {notificacionesDelUsuario(datos).map((n) => (
              <article className="journey-card" key={n.idNotificacion}>
                <div className="flex items-start gap-4">
                  <Bell size={19} />
                  <div>
                    <p>{n.mensaje}</p>
                    <small>
                      {fecha(n.fechaEnvio)} · {hora(n.fechaEnvio)}
                    </small>
                  </div>
                  {n.estado !== "LEIDA" && (
                    <Button
                      variant="bordered"
                      onPress={() => {
                        try {
                          movilidadService.marcarLeida(n.idNotificacion);
                        } catch (e) {
                          setError(e instanceof Error ? e.message : "No se pudo marcar como leída");
                        }
                      }}
                    >
                      Marcar como leída
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
          {notificacionesDelUsuario(datos).length === 0 && <Empty title="Estás al día" />}
        </>
      )}
      {kind === "incidentes" && <Reports admin />}
      {error && (
        <p role="alert" className="alert-message">
          {error}
        </p>
      )}
      {kind === "auditoria" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Acción</th>
                <th>Fecha</th>
                <th>Hora</th>
              </tr>
            </thead>
            <tbody>
              {datos.auditoria.map((a, i) => {
                const user = datos.usuarios.find((u) => u.idUsuario === a.idUsuario);
                return (
                  <tr key={i}>
                    <td>
                      {user?.nombre} {user?.apellido}
                    </td>
                    <td>{a.accion}</td>
                    <td>{fecha(a.fecha)}</td>
                    <td>{hora(a.fecha)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
function Empty({ title }: { title: string }) {
  return (
    <div className="empty-view">
      <Inbox size={30} />
      <h2>{title}</h2>
    </div>
  );
}
