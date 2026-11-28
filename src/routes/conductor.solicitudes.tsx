import { createFileRoute } from "@tanstack/react-router";
import { SectionPage } from "@/components/carpooling/section";
import { pageHead } from "@/domain/metadata";
export const Route = createFileRoute("/conductor/solicitudes")({
  head: () =>
    pageHead(
      "Solicitudes pendientes",
      "Solicitudes pendientes de la comunidad universitaria en Carpooling USC.",
    ),
  component: Page,
});
function Page() {
  return <SectionPage kind="solicitudes" />;
}
