import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Base styles
        "h-10 w-full rounded-md px-3 py-2 text-sm shadow-sm outline-none transition-all",
        "bg-slate-950/40 border border-slate-800 text-slate-100 backdrop-blur-sm",
        
        // Placeholder + file upload styling
        "placeholder:text-slate-500 file:text-slate-300 file:border-0 file:bg-transparent file:text-xs file:font-medium",

        // Hover
        "hover:border-slate-700",

        // Focus glow (emerald / cyan neon)
        "focus-visible:border-emerald-500/80 focus-visible:ring-[3px] focus-visible:ring-emerald-500/40",

        // Error state
        "aria-invalid:border-red-500 aria-invalid:ring-red-500/30",

        // Disabled
        "disabled:opacity-50 disabled:cursor-not-allowed",

        className
      )}
      {...props}
    />
  )
}

export { Input }
