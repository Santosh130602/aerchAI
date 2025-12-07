import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  [
    "inline-flex items-center justify-center w-fit shrink-0 whitespace-nowrap",
    "rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
    "gap-1 [&>svg]:size-3 [&>svg]:pointer-events-none",
    "transition-all duration-200",
    "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-emerald-500/40",
    "aria-invalid:border-red-500/80 aria-invalid:ring-red-500/30",
    "overflow-hidden",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          [
            "border-emerald-500/60 bg-gradient-to-r from-emerald-500/20 via-emerald-400/15 to-cyan-500/20",
            "text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.35)]",
            "[a&]:hover:from-emerald-500/30 [a&]:hover:to-cyan-500/30",
          ].join(" "),

        secondary:
          [
            "border-slate-600/70 bg-slate-900/70",
            "text-slate-200 shadow-[0_0_10px_rgba(15,23,42,0.7)]",
            "[a&]:hover:bg-slate-800/80",
          ].join(" "),

        destructive:
          [
            "border-red-500/80 bg-red-900/70 text-red-100",
            "shadow-[0_0_18px_rgba(248,113,113,0.5)]",
            "[a&]:hover:bg-red-800/80",
          ].join(" "),

        outline:
          [
            "border-emerald-400/70 text-emerald-200",
            "bg-transparent",
            "[a&]:hover:bg-emerald-500/10 [a&]:hover:text-emerald-100",
          ].join(" "),
      },
      size: {
        sm: "px-2 py-0.5 text-[10px]",
        md: "px-2.5 py-0.5 text-[11px]",
        lg: "px-3 py-1 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
)

function Badge({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
