import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md",
    "text-sm font-medium transition-all",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0",
    "outline-none focus-visible:ring-[3px] focus-visible:ring-emerald-500/40",
    "duration-150", // smooth animation
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-gradient-to-br from-emerald-500 to-cyan-500",
          "text-slate-900 font-semibold",
          "shadow-[0_4px_12px_rgba(16,185,129,0.25)]",
          "hover:shadow-[0_6px_18px_rgba(16,185,129,0.35)] hover:opacity-95",
          "active:scale-[0.98]",
        ].join(" "),
        
        destructive: [
          "bg-red-600 text-white",
          "hover:bg-red-700",
          "focus-visible:ring-red-500/40",
        ].join(" "),

        outline: [
          "border border-slate-700 text-slate-200",
          "bg-slate-900/40 backdrop-blur",
          "hover:border-emerald-400 hover:text-emerald-300",
          "hover:bg-slate-900/60",
          "transition-all duration-150",
        ].join(" "),

        secondary: [
          "bg-slate-800 text-slate-200",
          "hover:bg-slate-700 hover:text-white",
        ].join(" "),

        ghost: [
          "text-slate-300 hover:text-emerald-300",
          "hover:bg-slate-800/50",
        ].join(" "),

        link: "text-emerald-400 underline-offset-4 hover:underline font-medium",
      },

      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {

  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
