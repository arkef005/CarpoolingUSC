import { createContext, useContext } from "react";
import { store } from "@/services/store";
import type { Datos } from "@/domain/types";

export const AppContext = createContext<{ datos: Datos; ready: boolean; error: string | null }>({
  datos: store.get(),
  ready: false,
  error: null,
});
export const useApp = () => useContext(AppContext);
