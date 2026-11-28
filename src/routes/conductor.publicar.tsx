import { createFileRoute } from "@tanstack/react-router";
import { PublishPage } from "@/components/carpooling/publish";
import { pageHead } from "@/domain/metadata";
export const Route = createFileRoute("/conductor/publicar")({
  head: () => pageHead("Publicar viaje", "Publica un viaje compartido en Carpooling USC."),
  component: PublishPage,
});
