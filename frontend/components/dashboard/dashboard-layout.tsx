"use client"

import type React from "react"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  FileText,
  Users,
  Send,
  Inbox,
  BarChart3,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"

interface DashboardLayoutProps {
  children: React.ReactNode
  type: "user" | "vendor"
}

const userNavItems = [
  { href: "/user/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/user/rfp/create", label: "Create RFP", icon: FileText },
  { href: "/user/rfp/list", label: "My RFPs", icon: Send },
  { href: "/user/vendors", label: "Vendors", icon: Users },
]

const vendorNavItems = [
  { href: "/vendor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/vendor/rfp/inbox", label: "RFP Inbox", icon: Inbox },
  { href: "/vendor/proposals", label: "My Proposals", icon: FileText },
  { href: "/vendor/stats", label: "Statistics", icon: BarChart3 },
]

export function DashboardLayout({ children, type }: DashboardLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, vendor, logoutUser, logoutVendor } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = type === "user" ? userNavItems : vendorNavItems
  const currentUser = type === "user" ? user : vendor
  const displayName = type === "user" ? currentUser?.name || currentUser?.username : vendor?.name

  const handleLogout = () => {
    if (type === "user") {
      logoutUser()
      router.push("/auth/login")
    } else {
      logoutVendor()
      router.push("/auth/login")
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-64 w-64 rounded-full bg-emerald-500/25 blur-3xl" />
        <div className="absolute top-40 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
      </div>

      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 flex h-14 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-100 hover:bg-slate-900"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 shadow-md shadow-emerald-500/40">
              <span className="text-xs font-bold text-slate-950">A</span>
            </div>
            <span className="text-base font-semibold tracking-tight">Aerchain</span>
          </div>
        </div>
        <span className="max-w-[140px] truncate text-xs text-slate-400">
          {displayName || (type === "user" ? "User" : "Vendor")}
        </span>
      </header>

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-30 flex h-full w-64 flex-col border-r border-slate-800
          bg-slate-950/90 backdrop-blur-xl shadow-xl shadow-black/40
          transition-transform duration-300 lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand */}
        <div className="flex h-16 items-center border-b border-slate-800 px-5">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 shadow-md shadow-emerald-500/40">
              <span className="text-sm font-extrabold text-slate-950">A</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold leading-tight">Aerchain</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-emerald-300">
                {type === "user" ? "Buyer Workspace" : "Vendor Workspace"}
              </span>
            </div>
          </Link>
        </div>

        {/* User info */}
        <div className="border-b border-slate-800 px-5 py-3">
          <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">
            {type === "user" ? "User Account" : "Vendor Account"}
          </p>
          <p className="mt-1 truncate text-sm font-medium text-slate-50">
            {displayName || "Anonymous"}
          </p>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`
                  group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
                  transition-all
                  ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-500/90 to-cyan-500/90 text-slate-950 shadow-md shadow-emerald-500/40"
                      : "text-slate-300 hover:bg-slate-900 hover:text-slate-50"
                  }
                `}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? "text-slate-950" : "text-slate-400 group-hover:text-emerald-300"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-slate-800 p-3">
          <Button
            variant="ghost"
            className="flex w-full items-center justify-start rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-900 hover:text-rose-400"
            onClick={handleLogout}
          >
            <LogOut className="mr-3 h-5 w-5" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="min-h-screen pt-14 lg:pt-0 lg:pl-64">
        {/* Top “sub-header” inside dashboard */}
        <div className="border-b border-slate-800 bg-slate-950/80 px-4 py-3 backdrop-blur-md hidden lg:flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
              {type === "user" ? "Buyer Dashboard" : "Vendor Dashboard"}
            </p>
            <p className="text-sm font-medium text-slate-50">
              Welcome, {displayName || (type === "user" ? "Buyer" : "Vendor")}
            </p>
          </div>
          <div className="text-xs text-slate-400">
            Signed in as{" "}
            <span className="font-medium text-slate-200">
              {displayName || "Anonymous"}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            {/* subtle inner background card */}
            <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 sm:p-6 shadow-[0_18px_45px_rgba(0,0,0,0.65)]">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
