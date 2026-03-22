"use client"

import { useState, useCallback, useEffect } from "react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { LoginPage } from "@/components/login-page"
import { Dashboard } from "@/components/dashboard"
import { CompanyProfile } from "@/components/company-profile"
import { CustomersPage } from "@/components/customers-page"
import { SalesPage } from "@/components/sales-page"
import { PurchaseOrdersPage } from "@/components/purchase-orders-page"
import { InventoryPage } from "@/components/inventory-page"
import { QuotationsPage } from "@/components/quotations-page"
import { ReportsPage } from "@/components/reports-page"
import { Bell, LogOut, Search, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const sectionTitles: Record<string, string> = {
  dashboard: "Dashboard",
  company: "Company Profile",
  customers: "Customers",
  invoices: "Invoices",
  proforma: "Proforma Invoices",
  "delivery-notes": "Delivery Notes",
  "purchase-orders": "Purchase Orders",
  inventory: "Inventory",
  quotations: "Quotations",
  // "bank-ledger": "Bank Ledger",
  reports: "Reports",
}

export default function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userEmail, setUserEmail] = useState("")
  const [activeSection, setActiveSection] = useState("dashboard")
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  const handleLogin = useCallback((email: string) => {
    setUserEmail(email)
    setIsAuthenticated(true)

    localStorage.setItem(
      "login",
      JSON.stringify({
        email,
        isAuthenticated: true,
      })
    )
  }, [])

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false)
    setUserEmail("")
    setActiveSection("dashboard")
    localStorage.clear();
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem("login")

    if (stored) {
      try {
        const user = JSON.parse(stored)

        if (user?.isAuthenticated && user?.email) {
          setUserEmail(user.email)
          setIsAuthenticated(true)
        }
      } catch {
        // invalid storage
        localStorage.removeItem("login")
      }
    }

    setIsCheckingAuth(false) // ✅ important
  }, [])

  if (isCheckingAuth) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-muted-foreground">Checking authentication...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />
  }

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard />
      case "company":
        return <CompanyProfile />
      case "customers":
        return <CustomersPage />
      case "invoices":
        return <SalesPage filterType="invoice" />
      case "proforma":
        return <SalesPage filterType="proforma" />
      case "delivery-notes":
        return <SalesPage filterType="delivery-note" />
      case "purchase-orders":
        return <PurchaseOrdersPage />
      case "inventory":
        return <InventoryPage />
      case "quotations":
        return <QuotationsPage />
      // case "bank-ledger":
      //   return <BankLedgerPage />
      case "reports":
        return <ReportsPage />
      default:
        return <Dashboard />
    }
  }

  const displayName = userEmail.split("@")[0].replace(/[._-]/g, " ")

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onLogout={handleLogout}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top header bar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-4 lg:px-6">
          <div className="flex items-center gap-4 pl-12 lg:pl-0">
            <h1 className="text-lg font-semibold text-foreground">
              {sectionTitles[activeSection] || "Dashboard"}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="w-56 bg-muted/50 pl-9"
              />
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="size-5 text-muted-foreground" />
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
              <span className="sr-only">Notifications</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full border bg-muted/50 py-1 pl-1 pr-3 transition-colors hover:bg-muted">
                  <div className="flex size-8 items-center justify-center rounded-full bg-primary">
                    <User className="size-4 text-primary-foreground" />
                  </div>
                  <span className="hidden text-sm font-medium capitalize text-foreground sm:block">
                    {displayName}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium capitalize">{displayName}</span>
                  <span className="text-xs font-normal text-muted-foreground">{userEmail}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}
