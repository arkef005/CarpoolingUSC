import { createFileRoute } from "@tanstack/react-router";
import { SectionPage } from "@/components/carpooling/section";
import { pageHead } from "@/domain/metadata";
export const Route = createFileRoute("/admin/auditoria")({
  head: () =>
    pageHead(
      "Registro de auditoría",
      "Registro de auditoría de la comunidad universitaria en Carpooling USC.",
    ),
  component: Page,
});
function Page() {
  return <SectionPage kind="auditoria" />;
}
