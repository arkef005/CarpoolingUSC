// Modelo de datos de la aplicación (usuarios, viajes, reservas, reportes y notificaciones).
export type Rol = "CONDUCTOR" | "PASAJERO" | "ADMINISTRADOR";
export type EstadoCuenta = "PENDIENTE" | "VERIFICADA" | "ACTIVA" | "SUSPENDIDA";
export type EstadoViaje = "PROGRAMADO" | "LLENO" | "EN_CURSO" | "COMPLETADO" | "CANCELADO";
export type EstadoReserva = "PENDIENTE" | "CONFIRMADA" | "RECHAZADA" | "CANCELADA";
export interface Usuario {
  idUsuario: string;
  nombre: string;
  apellido: string;
  correoInstitucional: string;
  carne: string;
  rolInstitucional: "Estudiante" | "Docente" | "Administrativo";
  estadoCuenta: EstadoCuenta;
  identidadVerificada: boolean;
  reputacion: number;
  perfiles: Rol[];
}
export interface Conductor {
  idUsuario: string;
  numeroLicencia: string;
  vencimientoLicencia: string;
}
export interface Pasajero {
  idUsuario: string;
}
export interface AdministradorMovilidad {
  idUsuario: string;
}
export interface Vehiculo {
  placa: string;
  idUsuario: string;
  marca: string;
  modelo: string;
  capacidadPasajeros: number;
  rendimientoKmGal: number;
}
export interface Parada {
  idParada: string;
  orden: number;
  direccion: string;
  latitud: number;
  longitud: number;
  horaEstimada: string;
}
export interface Viaje {
  idViaje: string;
  idUsuario: string;
  placa: string;
  origen: string;
  destino: string;
  distanciaKm: number;
  duracionMin: number;
  peajes: number;
  fechaHoraSalida: string;
  asientosTotales: number;
  asientosDisponibles: number;
  estado: EstadoViaje;
  costoTotal: number;
  aporte?: number;
  paradas: Parada[];
}
export interface Reserva {
  idReserva: string;
  idViaje: string;
  idUsuario: string;
  asientosSolicitados: number;
  estado: EstadoReserva;
  fechaSolicitud: string;
  distanciaTramoKm: number;
  enColaEspera: boolean;
}
export interface PagoCompensacion {
  idPago: string;
  idReserva: string;
  monto: number;
  estado: "PENDIENTE" | "CALCULADO" | "BLOQUEADO" | "REGISTRADO";
  fechaRegistro: string | null;
  comprobante: string | null;
}
export interface Calificacion {
  idViaje: string;
  idAutor: string;
  idUsuario: string;
  estrellas: number;
  resena: string;
  tipo: "AL_CONDUCTOR" | "AL_PASAJERO";
  fecha: string;
}
export interface Incidente {
  idIncidente: string;
  idViaje: string;
  idUsuario: string;
  descripcion: string;
  fechaHora: string;
  estado: "REPORTADO" | "PENDIENTE" | "EN_REVISION" | "RESUELTO" | "DESCARTADO";
  resolucion: string | null;
  idUsuarioReportado?: string;
  involucrados?: string[];
  historial?: { estado: string; respuesta: string; fecha: string; idUsuario: string }[];
}
export interface Sancion {
  idUsuario: string;
  tipo: "PENALIZACION" | "SUSPENSION";
  origen: "CANCELACION" | "INCIDENTE";
  motivo: string;
  fechaInicio: string;
  fechaFin: string;
}
export interface Notificacion {
  idNotificacion: string;
  idUsuario: string;
  tipo: string;
  mensaje: string;
  canal: "APP";
  estado: "CREADA" | "ENVIADA" | "LEIDA" | "FALLIDA";
  fechaEnvio: string;
}
export interface Auditoria {
  idUsuario: string;
  accion: string;
  fecha: string;
}
export interface Sesion {
  idUsuario: string;
  rol: Rol;
}
export interface Datos {
  version: 1;
  usuarios: Usuario[];
  conductores: Conductor[];
  pasajeros: Pasajero[];
  administradores: AdministradorMovilidad[];
  vehiculos: Vehiculo[];
  viajes: Viaje[];
  reservas: Reserva[];
  pagos: PagoCompensacion[];
  calificaciones: Calificacion[];
  incidentes: Incidente[];
  sanciones: Sancion[];
  notificaciones: Notificacion[];
  auditoria: Auditoria[];
  sesion: Sesion | null;
}
