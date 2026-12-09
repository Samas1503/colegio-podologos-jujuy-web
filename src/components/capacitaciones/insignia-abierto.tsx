import { Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Insignia visible de que la capacitación admite matriculados de otras provincias (H-3.9). */
export function InsigniaAbiertoOtrasProvincias({ className }: { className?: string }) {
  return (
    <Badge variant="secondary" className={cn("h-auto px-3 py-1 text-sm font-semibold", className)}>
      <Globe data-icon="inline-start" aria-hidden="true" />
      Abierto a otras provincias
    </Badge>
  );
}
