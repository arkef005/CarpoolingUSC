import { createFileRoute } from "@tanstack/react-router";
import { SectionPage } from "@/components/carpooling/section";
import { pageHead } from "@/domain/metadata";
export const Route = createFileRoute("/historial")({
  head: () => pageHead("Historial", "Historial de la comunidad universitaria en Carpooling USC."),
  component: Page,
});
function Page() {
  return <SectionPage kind="historial" />;
}
