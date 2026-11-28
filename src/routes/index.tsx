import { createFileRoute } from "@tanstack/react-router";
import { Access } from "@/components/carpooling/access";
import { Dashboard } from "@/components/carpooling/dashboard";
import { useApp } from "@/components/carpooling/context";
import { pageHead } from "@/domain/metadata";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Inicio",
      "Transporte compartido para la comunidad de la Universidad Santiago de Cali.",
    ),
  component: Index,
});
function Index() {
  const { datos } = useApp();
  return datos.sesion ? <Dashboard /> : <Access />;
}
