import {
  CalendarDays,
  Circle,
  FileClock,
  FileText,
  Files,
  FolderOpen,
  Globe,
  IdCard,
  LayoutDashboard,
  Newspaper,
  ShieldCheck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { IconoNav } from "@/config/navegacion";

/** Ícono de línea por clave del menú; el faltante cae en `Circle`. */
export const ICONOS_NAV: Record<IconoNav, LucideIcon> = {
  inicio: LayoutDashboard,
  legajos: FolderOpen,
  documentacion: FileClock,
  credenciales: IdCard,
  archivos: Files,
  usuarios: UsersRound,
  cursos: CalendarDays,
  portal: Newspaper,
  sitio: Globe,
  verificar: ShieldCheck,
  requisitos: FileText,
};

export const ICONO_NAV_POR_DEFECTO: LucideIcon = Circle;
