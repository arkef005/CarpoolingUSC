import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { HeroUIProvider } from "@heroui/react";
import { store } from "@/services/store";
import { AppContext } from "./context";
export function AppProvider({ children }: { children: ReactNode }) {
  const datos = useSyncExternalStore(store.subscribe, store.get, store.get);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    try {
      store.initialize();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los datos.");
    }
    setReady(true);
  }, []);
  return (
    <HeroUIProvider locale="es-CO">
      <AppContext.Provider value={{ datos, ready, error }}>{children}</AppContext.Provider>
    </HeroUIProvider>
  );
}
