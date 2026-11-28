import { useState } from "react";
import { Input } from "@heroui/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "./controls";
import { viajeSchema, movilidadService } from "@/services/movilidadService";
import { AppShell } from "./shell";
import { useNavigate } from "@tanstack/react-router";

// El formulario muestra errores; el servicio vuelve a validar antes de guardar.
export function PublishPage() {
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof viajeSchema>, unknown, z.output<typeof viajeSchema>>({
    resolver: zodResolver(viajeSchema),
    defaultValues: { cupos: 1, aporte: 0 },
  });
  return (
    <AppShell roles={["CONDUCTOR"]}>
      <div className="page-top">
        <div>
          <h1>Publicar viaje</h1>
          <p>Comparte tu camino con la comunidad.</p>
        </div>
      </div>
      <form
        className="workflow-form"
        onSubmit={handleSubmit((data) => {
          try {
            movilidadService.publicar(data);
            void navigate({ to: "/conductor/viajes" });
          } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo publicar");
          }
        })}
        noValidate
      >
        <Input
          label="Origen"
          variant="bordered"
          {...register("origen")}
          isInvalid={Boolean(errors.origen)}
          errorMessage={errors.origen?.message}
        />
        <Input
          label="Destino"
          variant="bordered"
          {...register("destino")}
          isInvalid={Boolean(errors.destino)}
          errorMessage={errors.destino?.message}
        />
        <div className="form-pair">
          <Input
            label="Fecha de salida"
            type="date"
            variant="bordered"
            {...register("fecha")}
            isInvalid={Boolean(errors.fecha)}
            errorMessage={errors.fecha?.message}
          />
          <Input
            label="Hora de salida"
            type="time"
            variant="bordered"
            {...register("hora")}
            isInvalid={Boolean(errors.hora)}
            errorMessage={errors.hora?.message}
          />
        </div>
        <div className="form-pair">
          <Input
            label="Cupos"
            type="number"
            min={1}
            variant="bordered"
            {...register("cupos")}
            isInvalid={Boolean(errors.cupos)}
            errorMessage={errors.cupos?.message}
          />
          <Input
            label="Aporte por pasajero (COP)"
            type="number"
            min={0}
            variant="bordered"
            {...register("aporte")}
            isInvalid={Boolean(errors.aporte)}
            errorMessage={errors.aporte?.message}
          />
        </div>
        {error && (
          <p role="alert" className="alert-message">
            {error}
          </p>
        )}
        <div className="workflow-actions">
          <Button variant="bordered" onPress={() => void navigate({ to: "/conductor/viajes" })}>
            Volver
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Publicar viaje
          </Button>
        </div>
      </form>
    </AppShell>
  );
}
