import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        // Base visual style
        "min-h-20 w-full rounded-md px-3 py-2 text-sm shadow-sm outline-none transition-all",
        "bg-slate-950/40 border border-slate-800 text-slate-100 backdrop-blur-sm",

        // Placeholder
        "placeholder:text-slate-500",

        // Hover
        "hover:border-slate-700",

        // Focus emerald neon glow
        "focus-visible:border-emerald-500/80 focus-visible:ring-[3px] focus-visible:ring-emerald-500/40",

        // Error state
        "aria-invalid:border-red-500 aria-invalid:ring-red-500/30",

        // Disabled
        "disabled:opacity-50 disabled:cursor-not-allowed",

        "resize-none", // optional: remove resizing handle
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
