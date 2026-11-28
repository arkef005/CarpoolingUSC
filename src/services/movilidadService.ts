// Reglas del flujo principal: publicar viajes, solicitar y responder cupos, y gestionar reportes.
import { z } from "zod";
import { store } from "./store";
import type { Datos, Incidente, Rol } from "@/domain/types";

// Todas las cuentas consultan el mismo conjunto local; cambiar de cuenta no borra los cambios.
function cuenta(rol?: Rol) {
  const datos = store.get();
  const usuario = datos.usuarios.find((u) => u.idUsuario === datos.sesion?.idUsuario);
  if (
    !usuario ||
    usuario.estadoCuenta !== "ACTIVA" ||
    !usuario.identidadVerificada ||
    (rol && datos.sesion?.rol !== rol)
  )
    throw new Error("No tienes acceso a esta sección");
  return usuario;
}
function notificar(datos: Datos, ids: string[], tipo: string, mensaje: string) {
  for (const idUsuario of new Set(ids))
    datos.notificaciones.push({
      idNotificacion: crypto.randomUUID(),
      idUsuario,
      tipo,
      mensaje,
      canal: "APP",
      estado: "ENVIADA",
      fechaEnvio: new Date().toISOString(),
    });
}
const texto = z.string().trim().min(2, "Completa este campo").max(120, "Máximo 120 caracteres");
export const viajeSchema = z.object({
  origen: texto,
  destino: texto,
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha"),
  hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Selecciona una hora"),
  cupos: z.coerce.number().int().min(1, "Mínimo 1 cupo").max(8, "Máximo 8 cupos"),
  aporte: z.coerce
    .number()
    .int()
    .min(0, "El aporte no puede ser negativo")
    .max(100000, "Máximo $100.000"),
});
export type Publicacion = z.input<typeof viajeSchema>;
export const reporteSchema = z
  .object({
    idViaje: z.string(),
    idUsuarioReportado: z.string(),
    descripcion: z
      .string()
      .trim()
      .min(10, "Escribe al menos 10 caracteres")
      .max(2000, "Máximo 2.000 caracteres"),
  })
  .refine((d) => Boolean(d.idViaje || d.idUsuarioReportado), {
    message: "Selecciona un viaje o un usuario",
    path: ["idViaje"],
  });
export const movilidadService = {
  publicar: (input: Publicacion) => {
    const usuario = cuenta("CONDUCTOR");
    const parsed = viajeSchema.safeParse(input);
    if (!parsed.success)
      throw new Error(parsed.error.issues[0]?.message ?? "Revisa los datos del viaje");
    const v = parsed.data;
    if (v.origen.toLowerCase() === v.destino.toLowerCase())
      throw new Error("El origen y el destino deben ser distintos");
    const fechaHoraSalida = new Date(`${v.fecha}T${v.hora}:00-05:00`);
    if (!Number.isFinite(fechaHoraSalida.getTime()) || fechaHoraSalida <= new Date())
      throw new Error("La salida debe ser una fecha y hora futura");
    const vehiculo = store.get().vehiculos.find((item) => item.idUsuario === usuario.idUsuario);
    if (!vehiculo) throw new Error("Debes tener un vehículo registrado");
    if (v.cupos > vehiculo.capacidadPasajeros)
      throw new Error(`Tu vehículo admite hasta ${vehiculo.capacidadPasajeros} pasajeros`);
    const datos = structuredClone(store.get());
    const idViaje = crypto.randomUUID();
    datos.viajes.unshift({
      idViaje,
      idUsuario: usuario.idUsuario,
      placa: vehiculo.placa,
      origen: v.origen,
      destino: v.destino,
      fechaHoraSalida: fechaHoraSalida.toISOString(),
      asientosTotales: v.cupos,
      asientosDisponibles: v.cupos,
      aporte: v.aporte,
      costoTotal: 0,
      distanciaKm: 0,
      duracionMin: 0,
      peajes: 0,
      paradas: [],
      estado: "PROGRAMADO",
    });
    datos.auditoria.unshift({
      idUsuario: usuario.idUsuario,
      accion: `Publicó el viaje ${v.origen} → ${v.destino}`,
      fecha: new Date().toISOString(),
    });
    store.set(datos);
    return idViaje;
  },
  // Solicitar no ocupa cupo: se descuenta únicamente cuando el conductor acepta.
  solicitar: (idViaje: string, asientosSolicitados = 1) => {
    const usuario = cuenta("PASAJERO");
    if (!Number.isInteger(asientosSolicitados) || asientosSolicitados < 1)
      throw new Error("Selecciona al menos un cupo");
    const datos = structuredClone(store.get());
    const viaje = datos.viajes.find((v) => v.idViaje === idViaje);
    if (
      !viaje ||
      viaje.estado !== "PROGRAMADO" ||
      viaje.asientosDisponibles < asientosSolicitados ||
      new Date(viaje.fechaHoraSalida) <= new Date()
    )
      throw new Error("Este viaje no tiene cupos disponibles o ya salió");
    if (viaje.idUsuario === usuario.idUsuario)
      throw new Error("No puedes reservar tu propio viaje");
    if (
      datos.reservas.some(
        (r) =>
          r.idUsuario === usuario.idUsuario &&
          r.idViaje === idViaje &&
          ["PENDIENTE", "CONFIRMADA"].includes(r.estado),
      )
    )
      throw new Error("Ya tienes una solicitud para este viaje");
    const idReserva = crypto.randomUUID();
    datos.reservas.unshift({
      idReserva,
      idViaje,
      idUsuario: usuario.idUsuario,
      asientosSolicitados,
      estado: "PENDIENTE",
      fechaSolicitud: new Date().toISOString(),
      distanciaTramoKm: viaje.distanciaKm,
      enColaEspera: false,
    });
    notificar(
      datos,
      [viaje.idUsuario],
      "SOLICITUD",
      `${usuario.nombre} ${usuario.apellido} solicitó ${asientosSolicitados} cupo(s) en ${viaje.origen} → ${viaje.destino}.`,
    );
    notificar(
      datos,
      [usuario.idUsuario],
      "RESERVA",
      `Tu solicitud para ${viaje.origen} → ${viaje.destino} está pendiente.`,
    );
    store.set(datos);
    return idReserva;
  },
  responderSolicitud: (idReserva: string, aceptar: boolean, motivo = "") => {
    const usuario = cuenta("CONDUCTOR");
    const datos = structuredClone(store.get());
    const reserva = datos.reservas.find((r) => r.idReserva === idReserva);
    const viaje = datos.viajes.find((v) => v.idViaje === reserva?.idViaje);
    if (
      !reserva ||
      !viaje ||
      viaje.idUsuario !== usuario.idUsuario ||
      reserva.estado !== "PENDIENTE" ||
      reserva.enColaEspera
    )
      throw new Error("Esta solicitud no se puede modificar");
    if (!["PROGRAMADO", "LLENO"].includes(viaje.estado))
      throw new Error("El viaje ya no admite solicitudes");
    if (aceptar) {
      if (viaje.asientosDisponibles < reserva.asientosSolicitados)
        throw new Error("No hay suficientes cupos");
      reserva.estado = "CONFIRMADA";
      viaje.asientosDisponibles -= reserva.asientosSolicitados;
      if (!viaje.asientosDisponibles) viaje.estado = "LLENO";
    } else {
      const valid = z
        .string()
        .trim()
        .min(3, "Indica el motivo del rechazo")
        .max(500, "Máximo 500 caracteres")
        .safeParse(motivo);
      if (!valid.success) throw new Error(valid.error.issues[0]?.message ?? "Indica el motivo");
      reserva.estado = "RECHAZADA";
    }
    notificar(
      datos,
      [reserva.idUsuario],
      "RESERVA",
      `Tu reserva para ${viaje.origen} → ${viaje.destino} fue ${aceptar ? "confirmada" : `rechazada: ${motivo.trim()}`}.`,
    );
    store.set(datos);
  },
  crearReporte: (input: z.input<typeof reporteSchema>) => {
    const usuario = cuenta();
    const parsed = reporteSchema.safeParse(input);
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Revisa el reporte");
    const data = parsed.data;
    const datos = structuredClone(store.get());
    const viaje = datos.viajes.find((v) => v.idViaje === data.idViaje);
    if (data.idViaje && !viaje) throw new Error("El viaje no existe");
    if (
      data.idUsuarioReportado &&
      !datos.usuarios.some((u) => u.idUsuario === data.idUsuarioReportado)
    )
      throw new Error("El usuario no existe");
    if (data.idUsuarioReportado === usuario.idUsuario)
      throw new Error("No puedes reportarte a ti mismo");
    const involucrados = [
      ...new Set(
        [
          usuario.idUsuario,
          data.idUsuarioReportado,
          viaje?.idUsuario,
          ...datos.reservas
            .filter((r) => r.idViaje === viaje?.idViaje && r.estado === "CONFIRMADA")
            .map((r) => r.idUsuario),
        ].filter((id): id is string => Boolean(id)),
      ),
    ];
    const idIncidente = crypto.randomUUID();
    datos.incidentes.unshift({
      idIncidente,
      idViaje: data.idViaje,
      idUsuario: usuario.idUsuario,
      idUsuarioReportado: data.idUsuarioReportado,
      descripcion: data.descripcion,
      fechaHora: new Date().toISOString(),
      estado: "PENDIENTE",
      resolucion: null,
      involucrados,
      historial: [],
    });
    notificar(
      datos,
      datos.administradores.map((a) => a.idUsuario),
      "REPORTE",
      `Nuevo reporte: ${data.descripcion}`,
    );
    store.set(datos);
    return idIncidente;
  },
  // La respuesta se conserva en el reporte y se entrega a cada involucrado una sola vez.
  responderReporte: (
    idIncidente: string,
    estado: "PENDIENTE" | "EN_REVISION" | "RESUELTO",
    respuesta: string,
  ) => {
    const usuario = cuenta("ADMINISTRADOR");
    const parsed = z
      .object({
        estado: z.enum(["PENDIENTE", "EN_REVISION", "RESUELTO"]),
        respuesta: z
          .string()
          .trim()
          .min(3, "Escribe una respuesta")
          .max(2000, "Máximo 2.000 caracteres"),
      })
      .safeParse({ estado, respuesta });
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Revisa la respuesta");
    const datos = structuredClone(store.get());
    const reporte = datos.incidentes.find((i) => i.idIncidente === idIncidente);
    if (!reporte) throw new Error("El reporte no existe");
    reporte.estado = parsed.data.estado;
    reporte.resolucion = parsed.data.respuesta;
    (reporte.historial ??= []).push({
      estado,
      respuesta: parsed.data.respuesta,
      fecha: new Date().toISOString(),
      idUsuario: usuario.idUsuario,
    });
    const viaje = datos.viajes.find((v) => v.idViaje === reporte.idViaje);
    const ids = reporte.involucrados ?? [
      reporte.idUsuario,
      ...(reporte.idUsuarioReportado ? [reporte.idUsuarioReportado] : []),
      ...(viaje
        ? [
            viaje.idUsuario,
            ...datos.reservas
              .filter((r) => r.idViaje === viaje.idViaje && r.estado === "CONFIRMADA")
              .map((r) => r.idUsuario),
          ]
        : []),
    ];
    notificar(
      datos,
      ids,
      "RESPUESTA_REPORTE",
      `Respuesta al reporte «${reporte.descripcion}»: ${parsed.data.respuesta}`,
    );
    datos.auditoria.unshift({
      idUsuario: usuario.idUsuario,
      accion: `Actualizó reporte ${idIncidente} a ${estado}`,
      fecha: new Date().toISOString(),
    });
    store.set(datos);
  },
  marcarLeida: (id: string) => {
    const usuario = cuenta();
    const datos = structuredClone(store.get());
    const item = datos.notificaciones.find(
      (n) => n.idNotificacion === id && n.idUsuario === usuario.idUsuario,
    );
    if (!item) throw new Error("La notificación no existe");
    item.estado = "LEIDA";
    store.set(datos);
  },
};
export function reportesDelUsuario(datos: Datos): Incidente[] {
  const id = datos.sesion?.idUsuario;
  return datos.incidentes.filter(
    (i) =>
      i.idUsuario === id ||
      i.idUsuarioReportado === id ||
      i.involucrados?.includes(id ?? "") ||
      datos.viajes.find((v) => v.idViaje === i.idViaje)?.idUsuario === id ||
      datos.reservas.some(
        (r) => r.idViaje === i.idViaje && r.idUsuario === id && r.estado === "CONFIRMADA",
      ),
  );
}
export function filtrarReportes(items: Incidente[], estado: string, orden: string) {
  const rank: Record<string, number> = {
    PENDIENTE: 0,
    REPORTADO: 0,
    EN_REVISION: 1,
    RESUELTO: 2,
    DESCARTADO: 3,
  };
  return items
    .filter(
      (i) => estado === "TODOS" || (i.estado === "REPORTADO" ? "PENDIENTE" : i.estado) === estado,
    )
    .sort((a, b) =>
      orden === "ESTADO"
        ? (rank[a.estado] ?? 0) - (rank[b.estado] ?? 0) || b.fechaHora.localeCompare(a.fechaHora)
        : orden === "ANTIGUOS"
          ? a.fechaHora.localeCompare(b.fechaHora)
          : b.fechaHora.localeCompare(a.fechaHora),
    );
}
