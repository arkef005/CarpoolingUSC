// Marco común de las pantallas: encabezado con logo, navegación por rol y control de acceso.
import { useState, type ReactNode } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  ChevronDown,
  LogOut,
  MoreHorizontal,
  X,
  Check,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Skeleton } from "@heroui/react";
import { Button } from "./controls";
import { useApp } from "./context";
import { nav, commonNav, rolLabel } from "./navigation";
import { usuarioService } from "@/services/usuarioService";
import { notificacionesDelUsuario } from "@/services/selectors";
import { store } from "@/services/store";
import type { Rol } from "@/domain/types";
import logo from "@/assets/usc-logo.png.asset.json";

export function Brand() {
  return (
    <Link to="/" className="brand">
      <img className="usc-logo" src={logo.url} alt="Logo de la Universidad Santiago de Cali" />
      <span>
        Carpooling <strong>USC</strong>
        <small>Universidad Santiago de Cali</small>
      </span>
    </Link>
  );
}
export function AppShell({ children, roles }: { children: ReactNode; roles?: Rol[] }) {
  const { datos, ready, error } = useApp();
  const [menu, setMenu] = useState(false);
  const [notice, setNotice] = useState(false);
  const [feedback, setFeedback] = useState("");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const usuario = datos.usuarios.find((u) => u.idUsuario === datos.sesion?.idUsuario);
  const rol = datos.sesion?.rol;
  const notifications = notificacionesDelUsuario(datos);
  const attempt = (fn: () => void) => {
    try {
      fn();
      setMenu(false);
      void navigate({ to: "/" });
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : "No se pudo realizar la acción.");
    }
  };
  if (!ready)
    return (
      <div className="loading-view">
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="mt-8 h-72 w-full rounded-lg" />
      </div>
    );
  if (error)
    return (
      <div className="access-error">
        <ShieldCheck size={40} />
        <h1>No se pudieron cargar tus datos</h1>
        <p>{error}</p>
        <Button
          onPress={() => {
            try {
              store.reset();
              window.location.reload();
            } catch (e) {
              setFeedback(String(e));
            }
          }}
          startContent={<RotateCcw size={16} />}
        >
          Restablecer datos de ejemplo
        </Button>
        <p role="alert">{feedback}</p>
      </div>
    );
  if (!usuario || !rol)
    return (
      <div className="signed-out">
        <header className="public-header">
          <Brand />
          <span className="community-label">
            <ShieldCheck size={16} /> Comunidad universitaria
          </span>
        </header>
        <div className="access-error">
          <h1>Inicia sesión para continuar</h1>
          <Button onPress={() => void navigate({ to: "/acceso" })}>Ir al acceso</Button>
        </div>
      </div>
    );
  const allowed =
    (!roles || roles.includes(rol)) &&
    usuario.perfiles.includes(rol) &&
    usuario.estadoCuenta === "ACTIVA";
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Navegación principal">
            {nav[rol].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={pathname === item.to ? "nav-link active" : "nav-link"}
              >
                <item.icon size={17} />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <span className="role-chip">{rolLabel[rol]}</span>
            <Button
              isIconOnly
              variant="light"
              aria-label="Abrir notificaciones"
              onPress={() => setNotice(!notice)}
              className="bell-button"
            >
              <Bell size={21} />
              {notifications.filter((n) => n.estado !== "LEIDA").length > 0 && (
                <span className="notification-dot" />
              )}
            </Button>
            <Button
              variant="light"
              aria-label="Abrir menú de perfil"
              className="profile-button"
              onPress={() => setMenu(true)}
            >
              <span className="avatar">
                {usuario.nombre.charAt(0)}
                {usuario.apellido.charAt(0)}
              </span>
              <span className="profile-name">
                {usuario.nombre}
                <ChevronDown size={13} />
              </span>
            </Button>
          </div>
        </div>
      </header>
      {notice && (
        <aside className="notification-panel">
          <div className="section-heading">
            <h3>Notificaciones</h3>
            <Button
              isIconOnly
              variant="light"
              aria-label="Cerrar notificaciones"
              onPress={() => setNotice(false)}
            >
              <X size={17} />
            </Button>
          </div>
          {notifications.length ? (
            notifications.map((n) => <p key={n.idNotificacion}>{n.mensaje}</p>)
          ) : (
            <p>No tienes notificaciones.</p>
          )}
          <Link to="/notificaciones" onClick={() => setNotice(false)}>
            Ver todas las notificaciones →
          </Link>
        </aside>
      )}
      <main className="main-content">
        {feedback && <p role="alert">{feedback}</p>}
        {allowed ? (
          children
        ) : (
          <div className="access-error">
            <ShieldCheck size={40} />
            <h1>No tienes acceso a esta sección</h1>
            <Link to="/">Volver al inicio</Link>
          </div>
        )}
      </main>
      <footer className="site-footer">
        <span>
          Carpooling USC <span className="footer-dot">·</span> Comunidad que comparte el camino
        </span>
        <span>
          <ShieldCheck size={14} /> Exclusivo para la comunidad USC
        </span>
      </footer>
      <nav className="mobile-nav" aria-label="Navegación móvil">
        {nav[rol].map((item) => (
          <Link key={item.to} to={item.to} className={pathname === item.to ? "active" : ""}>
            <item.icon size={20} />
            <span>{item.label}</span>
          </Link>
        ))}
        <Button variant="light" className="more-button" onPress={() => setMenu(true)}>
          <MoreHorizontal size={20} />
          <span>Más</span>
        </Button>
      </nav>
      <Modal isOpen={menu} onOpenChange={setMenu} placement="center">
        <ModalContent>
          <ModalHeader>Mi cuenta</ModalHeader>
          <ModalBody>
            <div className="account-heading">
              <span className="avatar large">
                {usuario.nombre.charAt(0)}
                {usuario.apellido.charAt(0)}
              </span>
              <div>
                <strong>
                  {usuario.nombre} {usuario.apellido}
                </strong>
                <p>{usuario.correoInstitucional}</p>
              </div>
            </div>
            {commonNav.map((item) => (
              <Link className="menu-link" key={item.to} to={item.to} onClick={() => setMenu(false)}>
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
            <Link className="menu-link" to="/reportes" onClick={() => setMenu(false)}>
              <ShieldCheck size={18} />
              Mis reportes
            </Link>
            <p className="menu-caption">Cuentas de demostración</p>
            {(["CONDUCTOR", "PASAJERO", "ADMINISTRADOR"] as const).map((profile) => (
              <Button
                key={profile}
                variant="bordered"
                onPress={() => attempt(() => usuarioService.entrarDemostracion(profile))}
              >
                Entrar como {rolLabel[profile]}
              </Button>
            ))}
            {usuario.perfiles.length > 1 && (
              <>
                <p className="menu-caption">Perfil activo</p>
                {usuario.perfiles.map((profile) => (
                  <Button
                    key={profile}
                    variant="light"
                    onPress={() => attempt(() => usuarioService.alternarRol(profile))}
                  >
                    {rolLabel[profile]}
                    {rol === profile && <Check size={16} />}
                  </Button>
                ))}
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              variant="bordered"
              startContent={<LogOut size={16} />}
              onPress={() => attempt(usuarioService.salir)}
            >
              Cerrar sesión
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
