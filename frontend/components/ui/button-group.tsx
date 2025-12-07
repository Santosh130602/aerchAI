import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

const buttonGroupVariants = cva(
  [
    "flex w-fit items-stretch",
    "[&>*]:focus-visible:z-10 [&>*]:focus-visible:relative",
    "[&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit",
    "[&>input]:flex-1",
    "has-[>[data-slot=button-group]]:gap-2",
    // smooth transitions
    "transition-[box-shadow,border-color,background-color] duration-150",
  ].join(" "),
  {
    variants: {
      orientation: {
        horizontal:
          "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
        vertical:
          "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot : "div"

  return (
    <Comp
      className={cn(
        // container
        "flex items-center gap-2 rounded-md border px-4 text-sm font-medium",
        "shadow-[0_0_0_1px_rgba(15,23,42,0.9)]",
        // dark glass look
        "bg-slate-900/80 border-slate-700/90 text-slate-100",
        // hover / focus accents
        "transition-colors transition-shadow duration-150",
        "hover:border-emerald-500/70 hover:bg-slate-900",
        "hover:shadow-[0_0_0_1px_rgba(16,185,129,0.8),0_0_16px_rgba(16,185,129,0.35)]",
        "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative !m-0 self-stretch",
        "data-[orientation=vertical]:h-auto",
        "bg-slate-700/80",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}
