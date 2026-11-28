import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/carpooling/shell";
import { Reports } from "@/components/carpooling/reports";
import { pageHead } from "@/domain/metadata";
export const Route = createFileRoute("/reportes")({
  head: () =>
    pageHead("Mis reportes", "Consulta y crea reportes sobre viajes o usuarios de Carpooling USC."),
  component: Page,
});
function Page() {
  return (
    <AppShell>
      <div className="page-top">
        <div>
          <h1>Mis reportes</h1>
          <p>Seguimiento y respuestas de la comunidad.</p>
        </div>
      </div>
      <Reports />
    </AppShell>
  );
}
