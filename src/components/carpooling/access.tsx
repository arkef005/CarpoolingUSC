import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CarFront, UsersRound, ShieldCheck, RotateCcw, ArrowRight, Leaf } from "lucide-react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/react";
import campus from "@/assets/campus-carpooling.png.asset.json";
import { usuarioService } from "@/services/usuarioService";
import { store } from "@/services/store";
import { useApp } from "./context";
import { Brand } from "./shell";
import { Button } from "./controls";
import type { Rol } from "@/domain/types";

export function Access() {
  const navigate = useNavigate();
  const { ready } = useApp();
  const [reset, setReset] = useState(false);
  const [message, setMessage] = useState("");
  const profiles: { rol: Rol; title: string; name: string; Icon: typeof CarFront }[] = [
    { rol: "CONDUCTOR", title: "Conductor", name: "Daniel Rojas", Icon: CarFront },
    { rol: "PASAJERO", title: "Pasajero", name: "Camila Torres", Icon: UsersRound },
    { rol: "ADMINISTRADOR", title: "Administrador", name: "Mariana Vargas", Icon: ShieldCheck },
  ];
  function enter(rol: Rol) {
    try {
      usuarioService.entrarDemostracion(rol);
      void navigate({ to: "/" });
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "No se pudo iniciar sesión.");
    }
  }
  return (
    <>
      <header className="public-header">
        <Brand />
        <span className="community-label">
          <ShieldCheck size={17} /> Comunidad universitaria
        </span>
      </header>
      <main className="access-main">
        <section className="campus-cover access-cover">
          <img
            src={campus.url}
            alt="Estudiantes con un vehículo en un entorno universitario de Cali"
          />
          <div className="cover-shade" />
          <div className="cover-content">
            <span className="eyebrow">
              <Leaf size={14} /> UN MISMO DESTINO, MÁS COMPAÑÍA
            </span>
            <h1>Carpooling USC</h1>
            <p>Comparte el camino a la universidad. Menos vehículos, más conexiones.</p>
            <span className="eyebrow">
              <ShieldCheck size={14} /> Universidad Santiago de Cali
            </span>
          </div>
        </section>
        <div className="demo-heading">
          <h2>Bienvenido a tu comunidad</h2>
          <p>Acceso de demostración</p>
        </div>
        <section className="demo-grid" aria-label="Cuentas de demostración">
          {profiles.map(({ rol, title, name, Icon }) => (
            <article key={rol} className="demo-card">
              <Icon size={26} />
              <h3>{title}</h3>
              <p>
                {name} <span aria-hidden="true">·</span> Cuenta de ejemplo
              </p>
              <Button
                isDisabled={!ready}
                onPress={() => enter(rol)}
                endContent={<ArrowRight size={16} />}
              >
                Entrar como {title}
              </Button>
            </article>
          ))}
        </section>
        <div className="reset-row">
          <Button
            variant="light"
            startContent={<RotateCcw size={14} />}
            onPress={() => setReset(true)}
          >
            Restablecer datos de ejemplo
          </Button>
        </div>
        {message && (
          <p role="status" className="demo-heading">
            {message}
          </p>
        )}
      </main>
      <Modal isOpen={reset} onOpenChange={setReset} placement="center">
        <ModalContent>
          <ModalHeader>Restablecer datos de ejemplo</ModalHeader>
          <ModalBody>
            <p>
              Se eliminarán los cambios locales y se restaurarán las cuentas, viajes y reservas de
              ejemplo.
            </p>
          </ModalBody>
          <ModalFooter>
            <Button variant="bordered" onPress={() => setReset(false)}>
              Volver
            </Button>
            <Button
              onPress={() => {
                try {
                  store.reset();
                  setReset(false);
                  setMessage("Datos de ejemplo restablecidos.");
                } catch (e) {
                  setMessage(
                    e instanceof Error ? e.message : "No se pudieron restablecer los datos.",
                  );
                }
              }}
            >
              Restablecer
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
