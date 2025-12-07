import type React from "react"
import Link from "next/link"
import { Package } from "lucide-react"

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  description: string
}

export function AuthLayout({ children, title, description }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Background glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-64 w-64 rounded-full bg-emerald-500/25 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
      </div>

      <div className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row">
        {/* Left side: brand + testimonial / info */}
        <aside className="relative hidden w-full flex-col justify-between border-r border-slate-800 bg-slate-950/80 px-8 py-8 lg:flex lg:w-[52%]">
          {/* Subtle grid overlay */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.09]">
            <div className="h-full w-full bg-[linear-gradient(to_right,rgba(148,163,184,0.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.25)_1px,transparent_1px)] bg-[size:3.5rem_3.5rem]" />
          </div>

          <header className="relative z-10 flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 shadow-md shadow-emerald-500/40">
                <Package className="h-5 w-5 text-slate-950" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-semibold tracking-tight">Aerchain</span>
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-300">
                  RFP · Vendors · Proposals
                </span>
              </div>
            </Link>
          </header>

          <main className="relative z-10 mt-10 space-y-8">
            <div className="space-y-4">
              <p className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                <span className="mr-2 h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Powered by next-gen procurement intelligence
              </p>

              <blockquote className="text-xl font-medium leading-relaxed text-slate-50">
                “With Aerchain, our team evaluates proposals in hours instead of days.
                The AI extraction and comparison tools are absolute game-changers.”
              </blockquote>

              <div className="space-y-1 text-sm">
                <p className="font-semibold text-slate-50">Michael Chen</p>
                <p className="text-slate-400">Procurement Lead, Nova Global</p>
              </div>
            </div>



          </main>

          <footer className="relative z-10 mt-8 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex gap-4">


            </div>
          </footer>
        </aside>

        {/* Right side: form */}
        <main className="flex w-full items-center justify-center px-4 py-8 lg:w-[48%]">
          <div className="w-full max-w-md space-y-8">
            {/* Mobile logo */}
            <div className="flex items-center justify-center gap-2 lg:hidden">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 shadow-md shadow-emerald-500/40">
                  <Package className="h-5 w-5 text-slate-950" />
                </div>
                <span className="text-lg font-semibold tracking-tight text-slate-50">
                  Aerchain
                </span>
              </Link>
            </div>

            <div className="space-y-2 text-center lg:text-left">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-50">{title}</h1>
              <p className="text-sm text-slate-400">{description}</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 sm:p-6 shadow-[0_18px_45px_rgba(0,0,0,0.85)]">
              {children}
            </div>

            <p className="text-center text-xs text-slate-500 lg:text-left">
              Having trouble signing in?{" "}
              <span className="cursor-pointer text-emerald-300 hover:text-emerald-200">
                Contact support
              </span>
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
