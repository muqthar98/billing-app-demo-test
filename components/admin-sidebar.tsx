"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Building2,
  Users,
  ShoppingCart,
  Package,
  FileText,
  Landmark,
  BarChart3,
  ChevronDown,
  ChevronLeft,
  Receipt,
  FileCheck,
  Truck,
  ClipboardList,
  Menu,
  LogOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface NavItem {
  label: string
  icon: React.ReactNode
  key: string
  children?: { label: string; key: string; icon: React.ReactNode }[]
}

const navItems: NavItem[] = [
  { label: "Dashboard", icon: <LayoutDashboard className="size-5" />, key: "dashboard" },
  {
    label: "Profiles",
    icon: <Building2 className="size-5" />,
    key: "profiles",
    children: [
      { label: "Company Profile", key: "company", icon: <Building2 className="size-4" /> },
      { label: "Customers", key: "customers", icon: <Users className="size-4" /> },
    ],
  },
  {
    label: "Sales",
    icon: <ShoppingCart className="size-5" />,
    key: "sales",
    children: [
      { label: "Invoices", key: "invoices", icon: <Receipt className="size-4" /> },
      { label: "Proforma Invoices", key: "proforma", icon: <FileCheck className="size-4" /> },
      { label: "Delivery Notes", key: "delivery-notes", icon: <Truck className="size-4" /> },
    ],
  },
  {
    label: "Purchase",
    icon: <ClipboardList className="size-5" />,
    key: "purchase",
    children: [
      { label: "Purchase Orders", key: "purchase-orders", icon: <ClipboardList className="size-4" /> },
    ],
  },
  { label: "Inventory", icon: <Package className="size-5" />, key: "inventory" },
  { label: "Quotations", icon: <FileText className="size-5" />, key: "quotations" },
  // { label: "Bank Ledger", icon: <Landmark className="size-5" />, key: "bank-ledger" },
  { label: "Reports", icon: <BarChart3 className="size-5" />, key: "reports" },
]

interface AdminSidebarProps {
  activeSection: string
  onNavigate: (section: string) => void
  onLogout?: () => void
}

export function AdminSidebar({ activeSection, onNavigate, onLogout }: AdminSidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>(["profiles", "sales", "purchase"])
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleExpand = (key: string) => {
    setExpandedItems((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const handleNavigate = (key: string) => {
    onNavigate(key)
    setMobileOpen(false)
  }

  const isActive = (key: string) => activeSection === key

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary">
          <Building2 className="size-5 text-sidebar-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-sidebar-foreground">Gulf Trading</span>
            <span className="text-xs text-sidebar-foreground/60">Admin Panel</span>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => (
            <li key={item.key}>
              {item.children ? (
                <div>
                  <button
                    onClick={() => collapsed ? handleNavigate(item.children![0].key) : toggleExpand(item.key)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    {item.icon}
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left">{item.label}</span>
                        <ChevronDown
                          className={cn(
                            "size-4 transition-transform",
                            expandedItems.includes(item.key) && "rotate-180"
                          )}
                        />
                      </>
                    )}
                  </button>
                  {!collapsed && expandedItems.includes(item.key) && (
                    <ul className="ml-4 mt-1 flex flex-col gap-0.5 border-l border-sidebar-border pl-3">
                      {item.children.map((child) => (
                        <li key={child.key}>
                          <button
                            onClick={() => handleNavigate(child.key)}
                            className={cn(
                              "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                              isActive(child.key)
                                ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                                : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            )}
                          >
                            {child.icon}
                            <span>{child.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => handleNavigate(item.key)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(item.key)
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  {item.icon}
                  {!collapsed && <span>{item.label}</span>}
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-1 border-t border-sidebar-border p-3">
        {onLogout && (
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="size-5" />
            {!collapsed && <span>Sign out</span>}
          </button>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:flex"
        >
          <ChevronLeft className={cn("size-4 transition-transform", collapsed && "rotate-180")} />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile hamburger */}
      <Button
        variant="outline"
        size="icon"
        className="fixed top-3 left-3 z-50 lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Menu className="size-5" />
        <span className="sr-only">Toggle menu</span>
      </Button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 bg-sidebar transition-all duration-300 lg:relative",
          collapsed ? "w-[68px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
