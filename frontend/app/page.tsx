import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Package, Users, ArrowRight, Shield, Zap, Globe } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Decorative background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-20 h-72 w-72 rounded-full bg-emerald-500/25 blur-3xl" />
        <div className="absolute top-40 right-0 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 shadow-md shadow-emerald-500/40">
              <Package className="h-5 w-5 text-slate-950" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-50">
              Aerchain
            </span>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <Link href="#how-it-works" className="hover:text-slate-50">
              How it works
            </Link>
            <Link href="#features" className="hover:text-slate-50">
              Features
            </Link>
            <Link href="#who" className="hover:text-slate-50">
              For whom?
            </Link>
            <Link href="/auth/login" className="text-slate-300 hover:text-slate-50">
              Login
            </Link>
            <Link href="/user/dashboard">
              <Button
                size="sm"
                className="rounded-full bg-slate-50 px-4 text-sm text-slate-900 hover:bg-slate-200"
              >
                Get Started
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="mx-auto max-w-6xl px-4">
        <section className="grid gap-10 py-10 md:grid-cols-[1.3fr_1fr] md:py-16">
          {/* Left */}
          <div className="flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              RFPs · Vendors · Proposals · One workspace
            </div>

            <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
              Turn messy{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                supply chain emails
              </span>{" "}
              into clear decisions.
            </h1>

            <p className="mt-4 max-w-xl text-pretty text-sm text-slate-300 sm:text-base">
              Aerchain centralizes your RFPs, vendors, and proposals. Send invitations,
              receive email responses, and compare offers without leaving one clean,
              collaborative dashboard.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/auth/signup?type=user" className="sm:w-auto w-full">
                <Button className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 text-slate-950 hover:bg-emerald-400">
                  <Users className="h-4 w-4" />
                  Sign up as Buyer
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth/signup?type=vendor" className="sm:w-auto w-full">
                <Button
                  variant="outline"
                  className="flex w-full items-center justify-center gap-2 rounded-full border-slate-600 bg-slate-900/60 text-slate-50 hover:bg-slate-800"
                >
                  <Package className="h-4 w-4" />
                  Register as Vendor
                </Button>
              </Link>
            </div>

            <div className="mt-6 grid gap-4 text-xs text-slate-400 sm:grid-cols-3">
              <div>
                <div className="text-sm font-semibold text-slate-50">Email in, data out</div>
                <p>Vendor replies are parsed into structured proposals automatically.</p>
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-50">Side-by-side comparison</div>
                <p>Compare price, delivery, and terms with one shared view.</p>
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-50">Built for teams</div>
                <p>Invite teammates, track status, and keep everyone aligned.</p>
              </div>
            </div>
          </div>

          {/* Right visual card */}
          <div className="relative">
            <div className="absolute -top-6 right-2 h-20 w-20 rounded-full bg-emerald-500/25 blur-2xl" />
            <div className="absolute bottom-0 -left-4 h-24 w-24 rounded-full bg-cyan-500/25 blur-2xl" />
            <div className="relative rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-black/40 backdrop-blur">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-medium text-slate-100">Sample RFP Overview</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.14em] text-slate-500">
                      RFP
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                      Office hardware
                    </span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-50">
                    Laptops & peripherals – Q3 refresh
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    4 vendors invited · 3 proposals received
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                    <div className="text-[11px] text-slate-400">Best price</div>
                    <div className="mt-1 text-sm font-semibold text-emerald-400">$42,300</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                    <div className="text-[11px] text-slate-400">Fastest delivery</div>
                    <div className="mt-1 text-sm font-semibold text-slate-50">7 days</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                    <div className="text-[11px] text-slate-400">Warranty up to</div>
                    <div className="mt-1 text-sm font-semibold text-slate-50">24 months</div>
                  </div>
                </div>

                <div className="mt-2 rounded-lg bg-slate-900 px-3 py-2 text-xs text-slate-300">
                  <span className="font-medium text-slate-50">AI summary:</span> Vendor B
                  offers the best balance of price, delivery time, and warranty. Payment terms:
                  30% advance, 70% on delivery.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-12">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-2xl font-semibold text-slate-50 sm:text-3xl">
              How Aerchain fits into your existing workflow
            </h2>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              No need to change tools. Keep using email—Aerchain just makes sense of it.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">
                Step 1
              </div>
              <h3 className="text-sm font-semibold text-slate-50">Create an RFP</h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                Paste your requirements or upload a document. Aerchain structures it into
                items, specs, and budgets.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">
                Step 2
              </div>
              <h3 className="text-sm font-semibold text-slate-50">Invite vendors</h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                Send email invitations directly from Aerchain. Vendors simply reply from
                their inbox as usual.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">
                Step 3
              </div>
              <h3 className="text-sm font-semibold text-slate-50">Compare proposals</h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                Replies are parsed into structured proposals with price, delivery, warranty
                and terms in one view.
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-10">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-2xl font-semibold text-slate-50 sm:text-3xl">
              Everything you need in one place
            </h2>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              Designed for modern procurement and vendor management teams.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-s
late-800 bg-slate-900/80 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Shield className="h-5 w-5 text-emerald-400" />
              </div>
              <h3 className="text-sm font-semibold text-slate-50">Secure by default</h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                Role-based access, audit trails, and safe handling of vendor proposals and
                attachments.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10">
                <Zap className="h-5 w-5 text-cyan-400" />
              </div>
              <h3 className="text-sm font-semibold text-slate-50">Actionable insights</h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                Quickly see who is under budget, who delivers faster, and which vendors are
                most consistent.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10">
                <Globe className="h-5 w-5 text-indigo-300" />
              </div>
              <h3 className="text-sm font-semibold text-slate-50">Global-ready</h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                Manage vendors across regions while keeping communication, documents, and
                decisions centralized.
              </p>
            </div>
          </div>
        </section>

        {/* Buyer vs Vendor section */}
        <section id="who" className="py-12">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-2xl font-semibold text-slate-50 sm:text-3xl">
              Choose how you want to use Aerchain
            </h2>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              Whether you&apos;re sending RFPs or responding to them, Aerchain keeps things
              simple and transparent.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs text-slate-200">
                <Users className="h-4 w-4" />
                For buyers / procurement teams
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-50">
                Centralize your RFP process
              </h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                Keep all RFPs, vendor responses, and comparisons in one workspace instead
                of scattered inboxes and spreadsheets.
              </p>
              <Link href="/auth/signup?type=user">
                <Button className="mt-4 rounded-full bg-emerald-500 text-slate-950 hover:bg-emerald-400">
                  Start as Buyer
                </Button>
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs text-slate-200">
                <Package className="h-4 w-4" />
                For vendors / suppliers
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-50">
                Respond faster and stand out
              </h3>
              <p className="mt-2 text-xs text-slate-300 sm:text-sm">
                Send structured proposals directly from your inbox and make it easy for
                buyers to understand your offer.
              </p>
              <Link href="/auth/signup?type=vendor">
                <Button
                  variant="outline"
                  className="mt-4 rounded-full border-slate-600 bg-slate-900 text-slate-50 hover:bg-slate-800"
                >
                  Join as Vendor
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 md:flex-row">
          <p>© 2025 Aerchain. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="cursor-pointer hover:text-slate-200">Privacy</span>
            <span className="cursor-pointer hover:text-slate-200">Terms</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
