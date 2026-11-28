import {
  House,
  CarFront,
  UsersRound,
  Search,
  Ticket,
  ShieldCheck,
  ClipboardList,
  UserRound,
  History,
  Bell,
} from "lucide-react";
import type { Rol } from "@/domain/types";
export const nav = {
  CONDUCTOR: [
    { to: "/" as const, label: "Inicio", icon: House },
    { to: "/conductor/viajes" as const, label: "Mis viajes", icon: CarFront },
    { to: "/conductor/solicitudes" as const, label: "Solicitudes", icon: UsersRound },
  ],
  PASAJERO: [
    { to: "/" as const, label: "Inicio", icon: House },
    { to: "/pasajero/buscar" as const, label: "Buscar viajes", icon: Search },
    { to: "/pasajero/reservas" as const, label: "Mis reservas", icon: Ticket },
  ],
  ADMINISTRADOR: [
    { to: "/" as const, label: "Inicio", icon: House },
    { to: "/admin/incidentes" as const, label: "Incidentes", icon: ShieldCheck },
    { to: "/admin/auditoria" as const, label: "Auditoría", icon: ClipboardList },
  ],
};
export const commonNav = [
  { to: "/perfil" as const, label: "Mi perfil", icon: UserRound },
  { to: "/historial" as const, label: "Historial", icon: History },
  { to: "/notificaciones" as const, label: "Notificaciones", icon: Bell },
];
export const rolLabel: Record<Rol, string> = {
  CONDUCTOR: "Conductor",
  PASAJERO: "Pasajero",
  ADMINISTRADOR: "Administrador",
};
