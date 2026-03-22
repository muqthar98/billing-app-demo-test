"use client"

import { useState } from "react"
import { Building2, Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

interface LoginPageProps {
  onLogin: (email: string) => void
}

const DEMO_CREDENTIALS = {
  email: "admin@gulftrading.ae",
  password: "admin123",
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.")
      return
    }

    setIsLoading(true)

    // Simulate authentication delay
    await new Promise((resolve) => setTimeout(resolve, 1200))

    if (
      email.toLowerCase() === DEMO_CREDENTIALS.email &&
      password === DEMO_CREDENTIALS.password
    ) {
      onLogin(email)
      localStorage.setItem("login",
        JSON.stringify({email,isAuthenticated: true})
      )
    } else {
      setError("Invalid email or password. Please try again.")
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen">
      {/* Left side - Background image with overlay */}
      <div className="relative hidden w-1/2 lg:block xl:w-[55%]">
        <img
          src="/images/login-bg.jpg"
          alt="Dubai skyline at golden hour"
          className="absolute inset-0 size-full object-cover"
          crossOrigin="anonymous"
        />
        <div className="absolute inset-0 bg-linear-to-br from-sidebar/90 via-sidebar/75 to-sidebar/60" />

        {/* Overlay content */}
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-sidebar-primary">
              <Building2 className="size-6 text-sidebar-primary-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-sidebar-foreground">Gulf Trading & Supplies</h2>
              <p className="text-xs text-sidebar-foreground/60">Business Management System</p>
            </div>
          </div>

          <div className="max-w-lg">
            <h1 className="text-balance text-4xl leading-tight font-bold tracking-tight text-sidebar-foreground xl:text-5xl">
              Manage your business with confidence
            </h1>
            <p className="mt-4 text-pretty text-base leading-relaxed text-sidebar-foreground/70 xl:text-lg">
              Complete ERP solution for trading companies in the UAE. Handle invoicing, inventory, purchase orders, quotations, and financial reporting all in one place.
            </p>

            <div className="mt-8 flex flex-col gap-4">
              {[
                { label: "VAT-compliant invoicing (5% UAE)", icon: ShieldCheck },
                { label: "Multi-unit billing & conversion", icon: ArrowRight },
                { label: "Customer-specific pricing", icon: ArrowRight },
              ].map((feature) => (
                <div key={feature.label} className="flex items-center gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary/20">
                    <feature.icon className="size-4 text-sidebar-primary" />
                  </div>
                  <span className="text-sm text-sidebar-foreground/80">{feature.label}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-sidebar-foreground/40">
            2024 Gulf Trading & Supplies LLC. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex w-full items-center justify-center bg-background px-6 py-12 lg:w-1/2 xl:w-[45%]">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary">
              <Building2 className="size-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Gulf Trading & Supplies</h2>
              <p className="text-xs text-muted-foreground">Business Management System</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Welcome back
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Sign in to your account to access the admin panel
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Error message */}
            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
                <div className="size-1.5 shrink-0 rounded-full bg-destructive" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {/* Email field */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-foreground">
                Email address
              </Label>
              <div className="relative">
                <Mail
                  className={cn(
                    "absolute left-3 top-1/2 size-4 -translate-y-1/2 transition-colors",
                    focusedField === "email"
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
                />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.ae"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                  className="h-11 pl-10"
                  autoComplete="email"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password field */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-foreground">
                  Password
                </Label>
                <button
                  type="button"
                  className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
                  tabIndex={-1}
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock
                  className={cn(
                    "absolute left-3 top-1/2 size-4 -translate-y-1/2 transition-colors",
                    focusedField === "password"
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
                />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  className="h-11 pl-10 pr-11"
                  autoComplete="current-password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked: any) => setRememberMe(checked as boolean)}
                disabled={isLoading}
              />
              <Label
                htmlFor="remember"
                className="text-sm font-normal text-muted-foreground"
              >
                Remember me for 30 days
              </Label>
            </div>

            {/* Submit button */}
            <Button
              type="submit"
              className="h-11 w-full text-sm font-semibold"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="size-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign in
                  <ArrowRight className="size-4" />
                </span>
              )}
            </Button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-8 rounded-lg border border-border bg-muted/40 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Demo Credentials
            </p>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Email:</span>
                <code className="rounded bg-muted px-2 py-0.5 text-xs font-mono text-foreground">
                  admin@gulftrading.ae
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Password:</span>
                <code className="rounded bg-muted px-2 py-0.5 text-xs font-mono text-foreground">
                  admin123
                </code>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground lg:hidden">
            2024 Gulf Trading & Supplies LLC
          </p>
        </div>
      </div>
    </div>
  )
}
