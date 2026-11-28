export const moneda = (value: number) => `$${Math.round(value).toLocaleString("es-CO")}`;
export const fecha = (value: string) =>
  new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Bogota",
  }).format(new Date(value));
export const hora = (value: string) =>
  new Intl.DateTimeFormat("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "America/Bogota",
  }).format(new Date(value));
export const estado = (value: string) =>
  ({
    PROGRAMADO: "Programado",
    LLENO: "Lleno",
    EN_CURSO: "En curso",
    COMPLETADO: "Completado",
    CANCELADO: "Cancelado",
    PENDIENTE: "Pendiente",
    CONFIRMADA: "Confirmada",
    RECHAZADA: "Rechazada",
    CANCELADA: "Cancelada",
    REPORTADO: "Reportado",
    EN_REVISION: "En revisión",
    RESUELTO: "Resuelto",
    ACTIVA: "Activa",
    SUSPENDIDA: "Suspendida",
    CALCULADO: "Calculado",
    BLOQUEADO: "Bloqueado",
  })[value] ?? value;
