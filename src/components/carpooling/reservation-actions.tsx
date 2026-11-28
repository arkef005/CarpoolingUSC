import { useState } from "react";
import { Textarea, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/react";
import { Button } from "./controls";
import { movilidadService } from "@/services/movilidadService";

export function ReservationActions({ idReserva }: { idReserva: string }) {
  const [reject, setReject] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");
  function respond(aceptar: boolean) {
    try {
      movilidadService.responderSolicitud(idReserva, aceptar, motivo);
      setReject(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo responder");
    }
  }
  return (
    <>
      <div className="workflow-actions">
        <Button onPress={() => respond(true)}>Aceptar solicitud</Button>
        <Button variant="bordered" onPress={() => setReject(true)}>
          Rechazar
        </Button>
      </div>
      {error && !reject && (
        <p role="alert" className="alert-message">
          {error}
        </p>
      )}
      <Modal isOpen={reject} onOpenChange={setReject} placement="center">
        <ModalContent>
          <ModalHeader>Rechazar solicitud</ModalHeader>
          <ModalBody>
            <Textarea
              label="Motivo del rechazo"
              value={motivo}
              onValueChange={setMotivo}
              maxLength={500}
              variant="bordered"
            />
            {error && (
              <p role="alert" className="alert-message">
                {error}
              </p>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="bordered" onPress={() => setReject(false)}>
              Volver
            </Button>
            <Button onPress={() => respond(false)}>Confirmar rechazo</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
