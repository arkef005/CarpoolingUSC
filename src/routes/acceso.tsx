import { createFileRoute } from "@tanstack/react-router";
import { Access } from "@/components/carpooling/access";
import { pageHead } from "@/domain/metadata";
export const Route = createFileRoute("/acceso")({
  head: () => pageHead("Acceso", "Acceso a las cuentas de demostración de Carpooling USC."),
  component: Access,
});
