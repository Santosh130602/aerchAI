import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const alertVariants = cva(
  [
    "relative w-full rounded-xl border px-4 py-3 text-sm",
    "grid has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] grid-cols-[0_1fr]",
    "has-[>svg]:gap-x-3 gap-y-1 items-start",
    "[&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
    "backdrop-blur-md transition-shadow",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-slate-900/80 border-slate-700 text-slate-100",
          "shadow-[0_0_25px_rgba(16,185,129,0.12)]",
        ].join(" "),
        destructive: [
          "bg-red-950/70 border-red-600/60 text-red-100",
          "shadow-[0_0_30px_rgba(248,113,113,0.35)]",
          "[&>svg]:text-red-300",
          "*:data-[slot=alert-description]:text-red-200/90",
        ].join(" "),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 min-h-4 line-clamp-1 font-semibold tracking-tight",
        "bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-sm text-slate-300 [&_p]:leading-relaxed",
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription }
