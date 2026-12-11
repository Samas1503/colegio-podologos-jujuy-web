"use client";

import { useEffect } from "react";

/** Marca `<html>` con la página impresa del lote (A4): ver @page lote en globals.css. */
export function MarcaImpresionLote() {
  useEffect(() => {
    document.documentElement.dataset.impresionPagina = "lote";
    return () => {
      delete document.documentElement.dataset.impresionPagina;
    };
  }, []);
  return null;
}
