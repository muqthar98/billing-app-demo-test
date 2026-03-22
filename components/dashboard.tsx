"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
} from "lucide-react"
import { invoices, purchaseOrders, customers, products, bankTransactions } from "@/lib/data"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

const monthlyData = [
  { month: "Jul", sales: 18500, purchases: 12000 },
  { month: "Aug", sales: 22000, purchases: 14500 },
  { month: "Sep", sales: 19800, purchases: 11200 },
  { month: "Oct", sales: 26500, purchases: 16800 },
  { month: "Nov", sales: 24300, purchases: 15200 },
  { month: "Dec", sales: 31200, purchases: 19500 },
]

const categoryData = [
  { name: "Fasteners", value: 35, color: "var(--chart-1)" },
  { name: "Steel", value: 25, color: "var(--chart-2)" },
  { name: "Electrical", value: 15, color: "var(--chart-3)" },
  { name: "Building", value: 15, color: "var(--chart-4)" },
  { name: "Other", value: 10, color: "var(--chart-5)" },
]

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(amount)
}

function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "paid" || status === "received"
      ? "default"
      : status === "overdue" || status === "cancelled"
        ? "destructive"
        : "secondary"
  return (
    <Badge variant={variant} className="capitalize">
      {status}
    </Badge>
  )
}

export function Dashboard() {
  const totalSales = invoices
    .filter((i) => i.type === "invoice")
    .reduce((sum, i) => sum + i.grandTotal, 0)
  const totalPurchases = purchaseOrders.reduce((sum, po) => sum + po.grandTotal, 0)
  const totalCustomers = customers.length
  const lowStockCount = products.filter(
    (p) => p.stockQuantity <= p.reorderLevel
  ).length
  const currentBalance =
    bankTransactions[bankTransactions.length - 1]?.balance ?? 0

  const statsCards = [
    {
      title: "Total Sales",
      value: formatCurrency(totalSales),
      change: "+12.5%",
      trend: "up" as const,
      icon: DollarSign,
    },
    {
      title: "Total Purchases",
      value: formatCurrency(totalPurchases),
      change: "+8.2%",
      trend: "up" as const,
      icon: ShoppingCart,
    },
    {
      title: "Active Customers",
      value: totalCustomers.toString(),
      change: "+2",
      trend: "up" as const,
      icon: Users,
    },
    {
      title: "Low Stock Items",
      value: lowStockCount.toString(),
      change: lowStockCount > 0 ? "Needs attention" : "All good",
      trend: lowStockCount > 0 ? ("down" as const) : ("up" as const),
      icon: Package,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">
                    {stat.title}
                  </span>
                  <span className="text-2xl font-bold text-foreground">
                    {stat.value}
                  </span>
                  <div className="flex items-center gap-1 text-xs">
                    {stat.trend === "up" ? (
                      <TrendingUp className="size-3 text-success" />
                    ) : (
                      <TrendingDown className="size-3 text-destructive" />
                    )}
                    <span
                      className={
                        stat.trend === "up"
                          ? "text-success"
                          : "text-destructive"
                      }
                    >
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className="rounded-lg bg-primary/10 p-2.5">
                  <stat.icon className="size-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="flex items-center justify-between p-5">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-muted-foreground">Bank Balance</span>
            <span className="text-3xl font-bold text-foreground">
              {formatCurrency(currentBalance)}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-success/10 px-3 py-1.5">
            <ArrowUpRight className="size-4 text-success" />
            <span className="text-sm font-medium text-success">Healthy</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Monthly Sales vs Purchases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barGap={4}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis
                    dataKey="month"
                    className="text-xs"
                    tick={{ fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      color: "var(--foreground)",
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Bar
                    dataKey="sales"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                    name="Sales"
                  />
                  <Bar
                    dataKey="purchases"
                    fill="var(--chart-2)"
                    radius={[4, 4, 0, 0]}
                    name="Purchases"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Sales by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    strokeWidth={2}
                    stroke="var(--card)"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      color: "var(--foreground)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {categoryData.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <div
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-muted-foreground">{cat.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Recent Invoices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.slice(0, 5).map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">
                    {inv.invoiceNumber}
                  </TableCell>
                  <TableCell>{inv.customerName}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {inv.type.replace("-", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(inv.date).toLocaleDateString("en-GB")}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(inv.grandTotal)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={inv.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
