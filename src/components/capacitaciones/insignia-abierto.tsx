import { Chip } from "@heroui/react";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

/** Insignia visible de que la capacitación admite matriculados de otras provincias (H-3.9). */
export function InsigniaAbiertoOtrasProvincias({ className }: { className?: string }) {
  return (
    <Chip color="success" variant="soft" className={cn("min-h-8 text-base", className)}>
      <Globe data-icon="inline-start" aria-hidden="true" className="size-4" />
      Abierto a otras provincias
    </Chip>
  );
}
