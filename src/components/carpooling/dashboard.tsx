import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  CarFront,
  UsersRound,
  CircleCheck,
  Leaf,
  Bell,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import campus from "@/assets/campus-carpooling.png.asset.json";
import { useApp } from "./context";
import { AppShell } from "./shell";
import { Journey, Status } from "./journey";
import { resumen, viajesVisibles, notificacionesDelUsuario } from "@/services/selectors";
import { fecha, hora } from "@/domain/format";

export function CampusMap() {
  return (
    <>
      <div className="campus-map">
        <svg
          viewBox="0 0 300 200"
          role="img"
          aria-label="Esquema ilustrativo de la ruta al campus Pampalinda"
        >
          <path className="map-park" d="M210 0h90v67h-62zM0 136l45-13 38 77H0zM110 44h45v42h-45z" />
          <path
            className="map-street"
            d="M-5 30L307 144M-5 94L290 200M70-10L4 209M160-10L77 210M234-10L148 210M302 5L232 204M0 155L190-5"
          />
          <path className="map-route" d="M53 44L142 75L125 125L217 158" />
          <circle className="map-pin" cx="53" cy="44" r="6" />
          <circle className="map-pin" cx="217" cy="158" r="8" />
          <text className="map-label" x="11" y="22">
            San Fernando
          </text>
          <text className="map-label" x="145" y="51">
            Calle 5
          </text>
          <text className="map-label" x="151" y="112">
            Pampalinda
          </text>
          <text className="map-campus" x="171" y="183">
            Campus USC
          </text>
        </svg>
      </div>
      <div className="map-caption">
        <span>
          <MapPin size={10} className="inline" /> Sede Pampalinda
        </span>
        <span>Ruta ilustrativa</span>
      </div>
    </>
  );
}
export function Dashboard() {
  const { datos } = useApp();
  const rol = datos.sesion?.rol ?? "CONDUCTOR";
  const usuario = datos.usuarios.find((u) => u.idUsuario === datos.sesion?.idUsuario);
  const upcoming = viajesVisibles(datos, rol)
    .filter((v) => v.estado === "PROGRAMADO" || v.estado === "LLENO")
    .slice(0, 3);
  const notifications = notificacionesDelUsuario(datos);
  const destination =
    rol === "CONDUCTOR"
      ? "/conductor/viajes"
      : rol === "PASAJERO"
        ? "/pasajero/buscar"
        : "/admin/incidentes";
  const icons = [CarFront, UsersRound, CircleCheck];
  return (
    <AppShell>
      <div className="page-top">
        <div>
          <span className="eyebrow">
            <span>●</span> TU COMUNIDAD, TU CAMINO
          </span>
          <h1>
            Hola, {usuario?.nombre} <span aria-hidden="true">👋</span>
          </h1>
          <p>
            {rol === "ADMINISTRADOR"
              ? "Cuidemos juntos la movilidad de nuestra comunidad."
              : "Qué bueno tenerte de vuelta. ¿Vamos al campus?"}
          </p>
        </div>
        <span className="date-label">
          <CalendarDays size={15} />
          {fecha(new Date().toISOString())}
        </span>
      </div>
      <section className="campus-cover">
        <img
          src={campus.url}
          alt="Estudiantes compartiendo un vehículo en un entorno universitario"
        />
        <div className="cover-shade" />
        <div className="cover-content">
          <span className="eyebrow">CARPOOLING USC</span>
          <h2>
            El mismo destino.
            <br />
            Un mejor camino.
          </h2>
          <p>Comparte el viaje, divide los costos y conecta con tu comunidad.</p>
          <Link to={destination} className="cover-link">
            {rol === "CONDUCTOR"
              ? "Ver mis viajes"
              : rol === "PASAJERO"
                ? "Encontrar un viaje"
                : "Revisar incidentes"}
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <section className="stats-row" aria-label="Resumen de actividad">
        {resumen(datos).map((stat, i) => {
          const Icon = icons[i] ?? CarFront;
          return (
            <article key={stat.label} className="stat-card">
              <div>
                <p>{stat.label}</p>
                <strong>{stat.value.toString().padStart(2, "0")}</strong>
              </div>
              <span className="stat-icon">
                <Icon size={21} />
              </span>
            </article>
          );
        })}
      </section>
      <div className="dashboard-columns">
        <section>
          <div className="section-heading">
            <h2>
              {rol === "ADMINISTRADOR"
                ? "Incidentes recientes"
                : rol === "PASAJERO"
                  ? "Rumbo al campus"
                  : "Tus próximos viajes"}
            </h2>
            <Link to={destination}>
              Ver todos
              <ArrowRight size={13} />
            </Link>
          </div>
          <p className="section-subtitle">
            {rol === "ADMINISTRADOR"
              ? "Novedades de la comunidad universitaria"
              : rol === "PASAJERO"
                ? "Un camino compartido te espera"
                : "Todo listo para tu próxima salida"}
          </p>
          <div className="journey-list">
            {rol === "ADMINISTRADOR" ? (
              datos.incidentes.map((i) => (
                <article className="journey-card" key={i.idIncidente}>
                  <div className="journey-top">
                    <strong>{i.idIncidente.toUpperCase()}</strong>
                    <Status value={i.estado} />
                  </div>
                  <p>{i.descripcion}</p>
                  <small>{fecha(i.fechaHora)}</small>
                </article>
              ))
            ) : upcoming.length ? (
              upcoming.map((v) => <Journey key={v.idViaje} viaje={v} />)
            ) : (
              <div className="empty-view">
                <CarFront size={28} />
                <h3>No hay próximos viajes</h3>
                <p>Tu próxima salida aparecerá aquí.</p>
              </div>
            )}
          </div>
        </section>
        <aside className="dashboard-aside">
          <section className="sidebar-section">
            <div className="section-heading">
              <h3>Nos vemos en el campus</h3>
            </div>
            <CampusMap />
          </section>
          <section className="sidebar-section">
            <div className="section-heading">
              <h3>Últimas novedades</h3>
              <Link to="/notificaciones" aria-label="Ver notificaciones">
                <ArrowRight size={14} />
              </Link>
            </div>
            {notifications.length ? (
              notifications.slice(0, 3).map((n) => (
                <div className="notice-item" key={n.idNotificacion}>
                  <span className="notice-icon">
                    <Bell size={13} />
                  </span>
                  <div>
                    <p>{n.mensaje}</p>
                    <small>
                      {fecha(n.fechaEnvio)} · {hora(n.fechaEnvio)}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <p className="section-subtitle">Estás al día con tu comunidad.</p>
            )}
          </section>
          <section className="community-note">
            <Leaf size={22} />
            <div>
              <strong>Menos autos, más comunidad</strong>
              <p>Cada viaje compartido cuenta. Gracias por hacer parte del cambio.</p>
            </div>
          </section>
          <div className="community-note">
            <ShieldCheck size={20} />
            <div>
              <strong>Entre santiaguinos</strong>
              <p>Personas de tu universidad. El bienestar de todos es primero.</p>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
