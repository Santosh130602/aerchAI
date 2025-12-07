"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Eye, EyeOff, Loader2, Users, Package, Check } from "lucide-react"

export function SignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"user" | "vendor">("user")
  const [error, setError] = useState("")

  const [userFormData, setUserFormData] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  })

  const [vendorFormData, setVendorFormData] = useState({
    name: "",
    contactEmail: "",
    password: "",
    confirmPassword: "",
    phone: "",
    notes: "",
  })

  useEffect(() => {
    const type = searchParams.get("type")
    if (type === "vendor") {
      setActiveTab("vendor")
    }
  }, [searchParams])

 

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (userFormData.password !== userFormData.confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: userFormData.name || undefined,
          email: userFormData.email,
          username: userFormData.username,
          password: userFormData.password,
          avatar: "https://dvudhvuhvu.com",
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Signup failed")
      }

      router.push("/auth/login?registered=true")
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

    if (vendorFormData.password !== vendorFormData.confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/vendors/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: vendorFormData.name,
          contactEmail: vendorFormData.contactEmail,
          password: vendorFormData.password,
          phone: vendorFormData.phone || undefined,
          notes: vendorFormData.notes || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Registration failed")
      }

      router.push("/auth/login?registered=true&type=vendor")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6 text-slate-50">
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as "user" | "vendor")}
        className="w-full space-y-5"
      >
        <TabsList className="grid w-full grid-cols-2 rounded-full bg-slate-900/70 border border-slate-800 p-1">
          <TabsTrigger
            value="user"
            className="gap-2 rounded-full text-xs sm:text-sm data-[state=active]:bg-slate-950 data-[state=active]:text-emerald-300 data-[state=active]:shadow-[0_0_0_1px_rgba(16,185,129,0.6)] text-slate-300"
          >
            <Users className="w-4 h-4" />
            Buyer / User
          </TabsTrigger>
          <TabsTrigger
            value="vendor"
            className="gap-2 rounded-full text-xs sm:text-sm data-[state=active]:bg-slate-950 data-[state=active]:text-cyan-300 data-[state=active]:shadow-[0_0_0_1px_rgba(34,211,238,0.6)] text-slate-300"
          >
            <Package className="w-4 h-4" />
            Vendor
          </TabsTrigger>
        </TabsList>

        {/* USER SIGNUP */}
        <TabsContent value="user" className="mt-2">
          <form onSubmit={handleUserSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/60 text-rose-100 text-xs">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="user-name" className="text-xs text-slate-200">
                Full Name{" "}
                <span className="text-[11px] text-slate-500">(optional)</span>
              </Label>
              <Input
                id="user-name"
                type="text"
                placeholder="John Doe"
                value={userFormData.name}
                onChange={(e) => setUserFormData({ ...userFormData, name: e.target.value })}
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-emerald-500/60"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-username" className="text-xs text-slate-200">
                Username
              </Label>
              <Input
                id="user-username"
                type="text"
                placeholder="johndoe"
                value={userFormData.username}
                onChange={(e) => setUserFormData({ ...userFormData, username: e.target.value })}
                required
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-emerald-500/60"
              />
              <p className="text-[11px] text-slate-500">
                Must be unique and will be used for your profile.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-signup-email" className="text-xs text-slate-200">
                Email
              </Label>
              <Input
                id="user-signup-email"
                type="email"
                placeholder="you@example.com"
                value={userFormData.email}
                onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                required
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-emerald-500/60"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-signup-password" className="text-xs text-slate-200">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="user-signup-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={userFormData.password}
                  onChange={(e) =>
                    setUserFormData({ ...userFormData, password: e.target.value })
                  }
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

              {/* <div className="space-y-1 mt-2">
                {passwordRequirements.map((req, i) => {
                  const ok = req.test(userFormData.password)
                  return (
                    <div key={i} className="flex items-center gap-2 text-[11px]">
                      <Check
                        className={`w-3 h-3 ${
                          ok ? "text-emerald-400" : "text-slate-500"
                        }`}
                      />
                      <span className={ok ? "text-emerald-300" : "text-slate-500"}>
                        {req.label}
                      </span>
                    </div>
                  )
                })}
              </div> */}
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-confirm-password" className="text-xs text-slate-200">
                Confirm Password
              </Label>
              <Input
                id="user-confirm-password"
                type="password"
                placeholder="••••••••"
                value={userFormData.confirmPassword}
                onChange={(e) =>
                  setUserFormData({ ...userFormData, confirmPassword: e.target.value })
                }
                required
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-emerald-500/60"
              />
            </div>

            <Button
              type="submit"
              className="w-full rounded-full bg-emerald-500 text-slate-950 hover:bg-emerald-400"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create Buyer Account"
              )}
            </Button>
          </form>
        </TabsContent>

        {/* VENDOR SIGNUP */}
        <TabsContent value="vendor" className="mt-2">
          <form onSubmit={handleVendorSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/60 text-rose-100 text-xs">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="vendor-name" className="text-xs text-slate-200">
                Vendor / Company Name
              </Label>
              <Input
                id="vendor-name"
                type="text"
                placeholder="Acme Corp"
                value={vendorFormData.name}
                onChange={(e) => setVendorFormData({ ...vendorFormData, name: e.target.value })}
                required
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-cyan-500/60"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vendor-contact-email" className="text-xs text-slate-200">
                Contact Email
              </Label>
              <Input
                id="vendor-contact-email"
                type="email"
                placeholder="vendor@company.com"
                value={vendorFormData.contactEmail}
                onChange={(e) =>
                  setVendorFormData({ ...vendorFormData, contactEmail: e.target.value })
                }
                required
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-cyan-500/60"
              />
              <p className="text-[11px] text-slate-500">
                Used for RFP communication and login.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vendor-phone" className="text-xs text-slate-200">
                Phone <span className="text-slate-500 text-[11px]">(optional)</span>
              </Label>
              <Input
                id="vendor-phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={vendorFormData.phone}
                onChange={(e) => setVendorFormData({ ...vendorFormData, phone: e.target.value })}
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-cyan-500/60"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vendor-notes" className="text-xs text-slate-200">
                Notes / Description{" "}
                <span className="text-slate-500 text-[11px]">(optional)</span>
              </Label>
              <Textarea
                id="vendor-notes"
                placeholder="Tell us about your company, products, or services..."
                value={vendorFormData.notes}
                onChange={(e) => setVendorFormData({ ...vendorFormData, notes: e.target.value })}
                rows={3}
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-cyan-500/60"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vendor-signup-password" className="text-xs text-slate-200">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="vendor-signup-password"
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

              {/* <div className="space-y-1 mt-2">
                {passwordRequirements.map((req, i) => {
                  const ok = req.test(vendorFormData.password)
                  return (
                    <div key={i} className="flex items-center gap-2 text-[11px]">
                      <Check
                        className={`w-3 h-3 ${
                          ok ? "text-cyan-400" : "text-slate-500"
                        }`}
                      />
                      <span className={ok ? "text-cyan-300" : "text-slate-500"}>
                        {req.label}
                      </span>
                    </div>
                  )
                })}
              </div> */}
            </div>

            <div className="space-y-2">
              <Label htmlFor="vendor-confirm-password" className="text-xs text-slate-200">
                Confirm Password
              </Label>
              <Input
                id="vendor-confirm-password"
                type="password"
                placeholder="••••••••"
                value={vendorFormData.confirmPassword}
                onChange={(e) =>
                  setVendorFormData({
                    ...vendorFormData,
                    confirmPassword: e.target.value,
                  })
                }
                required
                className="bg-slate-900/70 border-slate-700 text-slate-50 placeholder:text-slate-500 focus-visible:ring-cyan-500/60"
              />
            </div>

            <Button
              type="submit"
              className="w-full rounded-full bg-cyan-500 text-slate-950 hover:bg-cyan-400"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Registering vendor...
                </>
              ) : (
                "Register as Vendor"
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-800" />
        </div>
        <div className="relative flex justify-center text-[11px] uppercase">
          <span className="bg-slate-950 px-2 text-slate-500">Or</span>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        Already have an account?{" "}
        <Link href="/auth/login" className="text-emerald-300 font-medium hover:text-emerald-200">
          Sign in
        </Link>
      </p>
    </div>
  )
}
