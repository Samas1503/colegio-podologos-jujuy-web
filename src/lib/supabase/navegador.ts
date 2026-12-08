"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { entornoPublico } from "@/config/entorno";

/**
 * Cliente de navegador solo con la clave anónima.
 * Devuelve null si faltan las variables: el esqueleto no debe fallar por eso.
 * El nombre del canal de turnos es provisional hasta que la API lo defina.
 */
export function crearClienteSupabaseNavegador(): SupabaseClient | null {
  const { urlSupabase, claveAnonSupabase } = entornoPublico();
  if (!urlSupabase || !claveAnonSupabase) return null;
  return createClient(urlSupabase, claveAnonSupabase);
}

export function canalDeTurnos(profesionalId: string) {
  return `turnos:${profesionalId}`;
}
