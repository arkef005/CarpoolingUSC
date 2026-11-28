// Tarjeta de viaje con detalle y botón «Solicitar cupo» para pasajeros.
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { movilidadService } from "@/services/movilidadService";
import { CalendarDays, Clock3, UsersRound, Route, ArrowRight, Star, MapPin } from "lucide-react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/react";
import type { Viaje } from "@/domain/types";
import { useApp } from "./context";
import { Button } from "./controls";
import { fecha, hora, estado, moneda } from "@/domain/format";

export function Status({ value }: { value: string }) {
  return <span className={`status status-${value}`}>{estado(value)}</span>;
}
export function Journey({ viaje }: { viaje: Viaje }) {
  const { datos } = useApp();
  const [detail, setDetail] = useState(false);
  const [message, setMessage] = useState("");
  const reserva = datos.reservas.find(
    (r) =>
      r.idViaje === viaje.idViaje &&
      r.idUsuario === datos.sesion?.idUsuario &&
      ["PENDIENTE", "CONFIRMADA"].includes(r.estado),
  );
  const usuario = datos.usuarios.find((u) => u.idUsuario === viaje.idUsuario);
  const vehiculo = datos.vehiculos.find((v) => v.placa === viaje.placa);
  return (
    <article className="journey-card">
      <div className="journey-top">
        <span className="journey-date">
          <CalendarDays size={12} />
          {fecha(viaje.fechaHoraSalida)}
        </span>
        <Status value={viaje.estado} />
      </div>
      <div className="route-line">
        <span>{viaje.origen}</span>
        <ArrowRight size={15} />
        <span>{viaje.destino.replace(" · Pampalinda", "")}</span>
      </div>
      <div className="journey-meta">
        <span>
          <Clock3 size={13} />
          {hora(viaje.fechaHoraSalida)}
        </span>
        <span>
          <UsersRound size={13} />
          {viaje.asientosDisponibles} cupos disponibles
        </span>
        <span>
          <Route size={13} />
          {viaje.distanciaKm} km
        </span>
      </div>
      <div className="journey-bottom">
        <div className="driver">
          <span className="avatar">
            {usuario?.nombre.charAt(0)}
            {usuario?.apellido.charAt(0)}
          </span>
          <span>
            {usuario?.nombre} {usuario?.apellido}
          </span>
          <span className="rating">
            <Star size={11} />
            {usuario?.reputacion}
          </span>
        </div>
        <Button
          variant="bordered"
          className="detail-button"
          onPress={() => setDetail(true)}
          endContent={<ArrowRight size={12} />}
        >
          Ver viaje
        </Button>
      </div>
      {viaje.aporte !== undefined && (
        <p className="journey-contribution">
          {moneda(viaje.aporte)} <small>por pasajero</small>
        </p>
      )}
      {datos.sesion?.rol === "PASAJERO" && viaje.idUsuario !== datos.sesion.idUsuario && (
        <div className="workflow-actions">
          {reserva ? (
            <Status value={reserva.estado} />
          ) : (
            <Button
              isDisabled={
                viaje.estado !== "PROGRAMADO" ||
                viaje.asientosDisponibles < 1 ||
                new Date(viaje.fechaHoraSalida) <= new Date()
              }
              onPress={() => {
                try {
                  movilidadService.solicitar(viaje.idViaje);
                  setMessage("Solicitud enviada. Consulta Mis reservas.");
                } catch (e) {
                  setMessage(e instanceof Error ? e.message : "No se pudo solicitar");
                }
              }}
            >
              Solicitar cupo
            </Button>
          )}
        </div>
      )}
      {message && <p role="status">{message}</p>}
      <Modal isOpen={detail} onOpenChange={setDetail} placement="center" scrollBehavior="inside">
        <ModalContent>
          <ModalHeader>Detalle del viaje</ModalHeader>
          <ModalBody>
            <Status value={viaje.estado} />
            <div className="route-line">
              <MapPin size={18} />
              {viaje.origen} → {viaje.destino}
            </div>
            <dl className="detail-data">
              <div>
                <dt>Fecha y salida</dt>
                <dd>
                  {fecha(viaje.fechaHoraSalida)} · {hora(viaje.fechaHoraSalida)}
                </dd>
              </div>
              <div>
                <dt>Conductor</dt>
                <dd>
                  {usuario?.nombre} {usuario?.apellido}
                </dd>
              </div>
              <div>
                <dt>Vehículo</dt>
                <dd>
                  {vehiculo?.marca} {vehiculo?.modelo}
                </dd>
              </div>
              <div>
                <dt>Placa</dt>
                <dd>{viaje.placa}</dd>
              </div>
              <div>
                <dt>Cupos disponibles</dt>
                <dd>
                  {viaje.asientosDisponibles} de {viaje.asientosTotales}
                </dd>
              </div>
              <div>
                <dt>Costo total</dt>
                <dd>{moneda(viaje.costoTotal)}</dd>
              </div>
              <div>
                <dt>Distancia</dt>
                <dd>{viaje.distanciaKm} km</dd>
              </div>
              <div>
                <dt>Duración</dt>
                <dd>{viaje.duracionMin} minutos</dd>
              </div>
            </dl>
            <h3>Paradas</h3>
            {viaje.paradas.length ? (
              viaje.paradas.map((p) => (
                <p key={p.idParada}>
                  {p.orden}. {p.direccion} · {hora(p.horaEstimada)}
                </p>
              ))
            ) : (
              <p>Sin paradas intermedias.</p>
            )}
            <small>Ruta y peajes simulados</small>
            <Link className="menu-link" to="/reportes">
              Reportar viaje o usuario →
            </Link>
          </ModalBody>
          <ModalFooter>
            <Button variant="bordered" onPress={() => setDetail(false)}>
              Cerrar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </article>
  );
}
