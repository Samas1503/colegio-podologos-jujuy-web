"use client";
import { useEffect } from "react";

/** Marca `data-hidratado` en <html> cuando React hidrató la página (lo esperan los e2e). */
export function MarcaHidratacion() {
  useEffect(() => {
    document.documentElement.dataset.hidratado = "1";
  }, []);
  return null;
}
