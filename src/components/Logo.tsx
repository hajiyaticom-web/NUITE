import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-serif text-2xl font-medium uppercase leading-none tracking-[0.32em] text-foreground",
        className,
      )}
    >
      Nuité
    </span>
  );
}
