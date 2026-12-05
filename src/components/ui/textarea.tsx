import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-32 w-full rounded-[4px] border border-border bg-card px-3 py-2 text-sm leading-6 text-ink outline-none placeholder:text-muted/70 focus-visible:ring-2 focus-visible:ring-ochre",
        className,
      )}
      {...props}
    />
  );
}
