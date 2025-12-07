"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        // Base container
        "group/input-group relative flex w-full items-center min-w-0",
        "h-10 has-[>textarea]:h-auto",
        "rounded-lg border shadow-[0_0_0_1px_rgba(15,23,42,0.8)]",
        "bg-slate-900/80 border-slate-700/80",
        "transition-all duration-200",

        // Hover
        "hover:border-emerald-500/60 hover:shadow-[0_0_0_1px_rgba(16,185,129,0.7),0_0_18px_rgba(16,185,129,0.35)]",

        // Focus state (any child input/textarea)
        "has-[[data-slot=input-group-control]:focus-visible]:border-emerald-500",
        "has-[[data-slot=input-group-control]:focus-visible]:ring-emerald-500/30",
        "has-[[data-slot=input-group-control]:focus-visible]:ring-[3px]",
        "has-[[data-slot=input-group-control]:focus-visible]:shadow-[0_0_0_1px_rgba(16,185,129,0.9),0_0_22px_rgba(16,185,129,0.45)]",

        // Error state
        "has-[[data-slot][aria-invalid=true]]:border-red-500/80",
        "has-[[data-slot][aria-invalid=true]]:ring-red-500/30",
        "has-[[data-slot][aria-invalid=true]]:shadow-[0_0_0_1px_rgba(248,113,113,0.9),0_0_20px_rgba(248,113,113,0.55)]",

        // Alignment variants
        "has-[>[data-align=inline-start]]:[&>input]:pl-2",
        "has-[>[data-align=inline-end]]:[&>input]:pr-2",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",

        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  [
    "flex items-center justify-center cursor-text select-none",
    "text-xs sm:text-sm font-medium",
    "py-1.5 text-slate-300",
    "gap-2 [&>svg:not([class*='size-'])]:size-4",
    "[&>kbd]:rounded-[calc(var(--radius)-5px)]",
    "group-data-[disabled=true]/input-group:opacity-50",
    "transition-colors duration-150",
  ].join(" "),
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-3 has-[>button]:ml-[-0.4rem] has-[>kbd]:ml-[-0.3rem]",
        "inline-end":
          "order-last pr-3 has-[>button]:mr-[-0.4rem] has-[>kbd]:mr-[-0.3rem]",
        "block-start":
          "order-first w-full justify-start px-3 pt-3 [.border-b]:pb-3 group-has-[>input]/input-group:pt-2.5",
        "block-end":
          "order-last w-full justify-start px-3 pb-3 [.border-t]:pt-3 group-has-[>input]/input-group:pb-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        inputGroupAddonVariants({ align }),
        "text-slate-300/80 group-hover/input-group:text-emerald-200",
        className
      )}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) return
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  "text-xs sm:text-sm shadow-none flex gap-2 items-center",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 px-2 rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-3.5 has-[>svg]:px-2",
        sm: "h-8 px-2.5 gap-1.5 rounded-md has-[>svg]:px-2.5",
        "icon-xs": "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(
        inputGroupButtonVariants({ size }),
        "text-slate-200 hover:text-emerald-200",
        className
      )}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-xs sm:text-sm text-slate-400",
        "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        "group-hover/input-group:text-emerald-200",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 min-w-0 rounded-none border-0 bg-transparent shadow-none",
        "text-slate-50 placeholder:text-slate-500",
        "focus-visible:ring-0 focus-visible:outline-none",
        "dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 min-w-0 resize-none rounded-none border-0 bg-transparent py-3 shadow-none",
        "text-slate-50 placeholder:text-slate-500",
        "focus-visible:ring-0 focus-visible:outline-none",
        "dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
