// Reportes: creación por cualquier usuario y revisión, filtros y respuestas del administrador.
import { useState } from "react";
import {
  Input,
  Textarea,
  Select,
  SelectItem,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/react";
import { Plus, MessageSquare } from "lucide-react";
import { useApp } from "./context";
import { Button } from "./controls";
import { Status } from "./journey";
import { movilidadService, reportesDelUsuario, filtrarReportes } from "@/services/movilidadService";
import { fecha, hora } from "@/domain/format";
import type { Incidente } from "@/domain/types";

export function Reports({ admin = false }: { admin?: boolean }) {
  const { datos } = useApp();
  const [filter, setFilter] = useState("TODOS");
  const [sort, setSort] = useState("RECIENTES");
  const [create, setCreate] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [idViaje, setViaje] = useState("");
  const [idUsuarioReportado, setUsuario] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [status, setStatus] = useState<"PENDIENTE" | "EN_REVISION" | "RESUELTO">("EN_REVISION");
  const [respuesta, setRespuesta] = useState("");
  const [error, setError] = useState("");
  const items = filtrarReportes(admin ? datos.incidentes : reportesDelUsuario(datos), filter, sort);
  const report = datos.incidentes.find((i) => i.idIncidente === selected);
  function run(action: () => void) {
    try {
      action();
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar");
    }
  }
  function open(i: Incidente) {
    setSelected(i.idIncidente);
    setStatus(
      i.estado === "RESUELTO"
        ? "RESUELTO"
        : i.estado === "EN_REVISION"
          ? "EN_REVISION"
          : "PENDIENTE",
    );
    setRespuesta("");
    setError("");
  }
  return (
    <>
      <div className="workflow-actions report-toolbar">
        <Button
          startContent={<Plus size={17} />}
          onPress={() => {
            setError("");
            setCreate(true);
          }}
        >
          Crear reporte
        </Button>
        <Select
          label="Estado"
          variant="bordered"
          selectedKeys={[filter]}
          onSelectionChange={(keys) => setFilter(String(Array.from(keys)[0] ?? "TODOS"))}
        >
          {["TODOS", "PENDIENTE", "EN_REVISION", "RESUELTO"].map((k) => (
            <SelectItem key={k}>
              {k === "TODOS"
                ? "Todos"
                : k === "PENDIENTE"
                  ? "Pendiente"
                  : k === "EN_REVISION"
                    ? "En revisión"
                    : "Resuelto"}
            </SelectItem>
          ))}
        </Select>
        <Select
          label="Orden"
          variant="bordered"
          selectedKeys={[sort]}
          onSelectionChange={(keys) => setSort(String(Array.from(keys)[0] ?? "RECIENTES"))}
        >
          {["RECIENTES", "ANTIGUOS", "ESTADO"].map((k) => (
            <SelectItem key={k}>
              {k === "RECIENTES"
                ? "Más recientes"
                : k === "ANTIGUOS"
                  ? "Más antiguos"
                  : "Por estado"}
            </SelectItem>
          ))}
        </Select>
      </div>
      <div className="journey-list">
        {items.map((i) => (
          <article className="journey-card report-card" key={i.idIncidente}>
            <div className="journey-top">
              <span className="journey-date">
                {fecha(i.fechaHora)} · {hora(i.fechaHora)}
              </span>
              <Status value={i.estado === "REPORTADO" ? "PENDIENTE" : i.estado} />
            </div>
            <p>{i.descripcion}</p>
            <p className="report-context">
              {datos.viajes.find((v) => v.idViaje === i.idViaje)?.origen ?? "Reporte de usuario"}
              {i.idUsuarioReportado &&
                ` · ${datos.usuarios.find((u) => u.idUsuario === i.idUsuarioReportado)?.nombre ?? ""}`}
            </p>
            {i.resolucion && (
              <p className="report-response">
                <MessageSquare size={15} />
                {i.resolucion}
              </p>
            )}
            <Button variant="bordered" onPress={() => open(i)}>
              {admin ? "Revisar reporte" : "Ver historial"}
            </Button>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="empty-view">
          <p>No hay reportes en este estado.</p>
        </div>
      )}
      <Modal isOpen={create} onOpenChange={setCreate} placement="center" scrollBehavior="inside">
        <ModalContent>
          <ModalHeader>Crear reporte</ModalHeader>
          <ModalBody>
            <Select
              label="Viaje (opcional)"
              variant="bordered"
              selectedKeys={idViaje ? [idViaje] : []}
              onSelectionChange={(keys) => setViaje(String(Array.from(keys)[0] ?? ""))}
            >
              {datos.viajes.map((v) => (
                <SelectItem key={v.idViaje}>
                  {v.origen} → {v.destino} · {fecha(v.fechaHoraSalida)}
                </SelectItem>
              ))}
            </Select>
            <Select
              label="Usuario (opcional)"
              variant="bordered"
              selectedKeys={idUsuarioReportado ? [idUsuarioReportado] : []}
              onSelectionChange={(keys) => setUsuario(String(Array.from(keys)[0] ?? ""))}
            >
              {datos.usuarios
                .filter((u) => u.idUsuario !== datos.sesion?.idUsuario)
                .map((u) => (
                  <SelectItem key={u.idUsuario}>
                    {u.nombre} {u.apellido}
                  </SelectItem>
                ))}
            </Select>
            <Textarea
              label="Descripción"
              variant="bordered"
              value={descripcion}
              onValueChange={setDescripcion}
              maxLength={2000}
            />
            {error && (
              <p role="alert" className="alert-message">
                {error}
              </p>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="bordered" onPress={() => setCreate(false)}>
              Volver
            </Button>
            <Button
              onPress={() =>
                run(() => {
                  movilidadService.crearReporte({ idViaje, idUsuarioReportado, descripcion });
                  setCreate(false);
                  setDescripcion("");
                  setViaje("");
                  setUsuario("");
                })
              }
            >
              Enviar reporte
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal
        isOpen={Boolean(report)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        placement="center"
        scrollBehavior="inside"
      >
        <ModalContent>
          <ModalHeader>{admin ? "Revisar reporte" : "Historial del reporte"}</ModalHeader>
          <ModalBody>
            {report && (
              <>
                <p>{report.descripcion}</p>
                <Status value={report.estado === "REPORTADO" ? "PENDIENTE" : report.estado} />
                <div className="report-history">
                  {report.historial?.length ? (
                    report.historial.map((h, i) => (
                      <div key={i}>
                        <Status value={h.estado} />
                        <p>{h.respuesta}</p>
                        <small>
                          {fecha(h.fecha)} · {hora(h.fecha)}
                        </small>
                      </div>
                    ))
                  ) : (
                    <p>{report.resolucion ?? "Aún no hay respuestas."}</p>
                  )}
                </div>
                {admin && (
                  <>
                    <Select
                      label="Nuevo estado"
                      variant="bordered"
                      selectedKeys={[status]}
                      onSelectionChange={(keys) => {
                        const value = Array.from(keys)[0];
                        if (
                          value === "PENDIENTE" ||
                          value === "EN_REVISION" ||
                          value === "RESUELTO"
                        )
                          setStatus(value);
                      }}
                    >
                      {["PENDIENTE", "EN_REVISION", "RESUELTO"].map((k) => (
                        <SelectItem key={k}>
                          {k === "PENDIENTE"
                            ? "Pendiente"
                            : k === "EN_REVISION"
                              ? "En revisión"
                              : "Resuelto"}
                        </SelectItem>
                      ))}
                    </Select>
                    <Textarea
                      label="Respuesta a los involucrados"
                      variant="bordered"
                      value={respuesta}
                      onValueChange={setRespuesta}
                      maxLength={2000}
                    />
                  </>
                )}
                {error && (
                  <p role="alert" className="alert-message">
                    {error}
                  </p>
                )}
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="bordered" onPress={() => setSelected(null)}>
              Cerrar
            </Button>
            {admin && report && (
              <Button
                onPress={() =>
                  run(() => {
                    movilidadService.responderReporte(report.idIncidente, status, respuesta);
                    setSelected(null);
                  })
                }
              >
                Guardar respuesta
              </Button>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
