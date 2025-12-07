"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Eye, EyeOff, Loader2, Users, Package } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export function LoginForm() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("user")
  const [error, setError] = useState("")
  const { vendorLogin } = useAuth()

  const [userFormData, setUserFormData] = useState({
    email: "",
    password: "",
  })

  const [vendorFormData, setVendorFormData] = useState({
    contactEmail: "",
    password: "",
  })

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userFormData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Login failed")
      }

      localStorage.setItem("token", data.data.token)
      localStorage.setItem("userType", "user")
      localStorage.setItem("user_data", JSON.stringify(data.data.user))
      window.location.href = "/user/dashboard"
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  const handleVendorSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      await vendorLogin(vendorFormData.contactEmail, vendorFormData.password)

      localStorage.setItem("userType", "vendor")
      window.location.href = "/vendor/dashboard"
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header inside auth card */}
      <div className="text-center space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-300">
          Welcome back
        </p>
        <h1 className="text-2xl font-semibold text-slate-50">Sign in to Aerchain</h1>
        <p className="text-xs text-slate-400">
          Choose your role and enter your credentials to access your workspace.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-6">
        <TabsList className="grid w-full grid-cols-2 rounded-full bg-slate-900/70 border border-slate-800 p-1">
          <TabsTrigger
            value="user"
            className="gap-2 rounded-full text-xs sm:text-sm data-[state=active]:bg-slate-950 data-[state=active]:text-emerald-300 data-[state=active]:shadow-[0_0_0_1px_rgba(16,185,129,0.5)] text-slate-300"
          >
            <Users className="w-4 h-4" />
            Buyer / User
          </TabsTrigger>
          <TabsTrigger
            value="vendor"
            className="gap-2 rounded-full text-xs sm:text-sm data-[state=active]:bg-slate-950 data-[state=active]:text-cyan-300 data-[state=active]:shadow-[0_0_0_1px_rgba(34,211,238,0.5)] text-slate-300"
          >
            <Package className="w-4 h-4" />
            Vendor
          </TabsTrigger>
        </TabsList>

        <TabsContent value="user" className="mt-4">
          <form onSubmit={handleUserSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="user-email" className="text-xs text-slate-200">
                Email
              </Label>
              <Input
                id="user-email"
                type="email"
                placeholder="you@example.com"
                value={userFormData.email}
                onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                required
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-emerald-500/60"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="user-password" className="text-xs text-slate-200">
                  Password
                </Label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs text-emerald-300 hover:text-emerald-200 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="user-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={userFormData.password}
                  onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                  required
                  className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-emerald-500/60 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full rounded-full bg-emerald-500 text-slate-950 hover:bg-emerald-400"
              disabled={isLoading}
            >
              {isLoading && activeTab === "user" ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in as Buyer"
              )}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="vendor" className="mt-4">
          <form onSubmit={handleVendorSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="vendor-email" className="text-xs text-slate-200">
                Contact Email
              </Label>
              <Input
                id="vendor-email"
                type="email"
                placeholder="vendor@company.com"
                value={vendorFormData.contactEmail}
                onChange={(e) =>
                  setVendorFormData({ ...vendorFormData, contactEmail: e.target.value })
                }
                required
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-cyan-500/60"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="vendor-password" className="text-xs text-slate-200">
                  Password
                </Label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs text-cyan-300 hover:text-cyan-200 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="vendor-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={vendorFormData.password}
                  onChange={(e) =>
                    setVendorFormData({ ...vendorFormData, password: e.target.value })
                  }
                  required
                  className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-cyan-500/60 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full rounded-full bg-cyan-500 text-slate-950 hover:bg-cyan-400"
              disabled={isLoading}
            >
              {isLoading && activeTab === "vendor" ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in as Vendor"
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-800" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-slate-950 px-2 text-slate-500">Or</span>
        </div>
      </div>

      <p className="text-center text-sm text-slate-400">
        Don&apos;t have an account?{" "}
        <Link href="/auth/signup" className="font-medium text-emerald-300 hover:text-emerald-200">
          Sign up
        </Link>
      </p>
    </div>
  )
}
