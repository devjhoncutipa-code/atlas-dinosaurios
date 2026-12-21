import type { ComponentProps } from "react";
const cn = (...c: (string | undefined)[]) => c.filter(Boolean).join(" ");

/** Ancho máximo de la web, con márgenes que respetan muescas y bordes. */
export function Contenedor({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-7xl",
        "pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]",
        "ancho:pr-[max(1.5rem,env(safe-area-inset-right))] ancho:pl-[max(1.5rem,env(safe-area-inset-left))]",
        className,
      )}
      {...props}
    />
  );
}
