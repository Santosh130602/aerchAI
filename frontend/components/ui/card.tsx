import * as React from "react"
import { cn } from "@/lib/utils"

// CARD WRAPPER
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-xl",
        "shadow-[0_0_28px_rgba(0,255,200,0.08)] transition-all",
        "hover:shadow-[0_0_40px_rgba(0,255,200,0.18)] hover:border-emerald-500/40",
        "text-slate-200 flex flex-col gap-6 py-6",
        className
      )}
      {...props}
    />
  )
}

// HEADER
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "px-6 pb-2 border-b border-slate-800/60",
        "@container/card-header grid grid-rows-[auto_auto] auto-rows-min",
        "gap-2 items-start",
        className
      )}
      {...props}
    />
  )
}

// TITLE
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "text-lg font-semibold tracking-tight",
        "bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent",
        className
      )}
      {...props}
    />
  )
}

// DESCRIPTION
function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "text-slate-400 text-sm leading-relaxed",
        className
      )}
      {...props}
    />
  )
}

// ACTION (button area)
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

// CONTENT
function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "px-6 text-slate-300",
        className
      )}
      {...props}
    />
  )
}

// FOOTER
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "px-6 pt-4 border-t border-slate-800/60 flex items-center",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
