"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  FileSpreadsheet,
  Download,
  TrendingUp,
  TrendingDown,
  BarChart3,
  DollarSign,
  ShoppingCart,
  Package,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts"
import { invoices, purchaseOrders, products, bankTransactions } from "@/lib/data"

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED", minimumFractionDigits: 2 }).format(amount)
}

const monthlyRevenueData = [
  { month: "Jan", revenue: 15200, expenses: 9800, profit: 5400 },
  { month: "Feb", revenue: 18500, expenses: 11200, profit: 7300 },
  { month: "Mar", revenue: 22000, expenses: 13400, profit: 8600 },
  { month: "Apr", revenue: 19800, expenses: 12100, profit: 7700 },
  { month: "May", revenue: 24500, expenses: 14800, profit: 9700 },
  { month: "Jun", revenue: 21000, expenses: 12500, profit: 8500 },
  { month: "Jul", revenue: 18500, expenses: 12000, profit: 6500 },
  { month: "Aug", revenue: 22000, expenses: 14500, profit: 7500 },
  { month: "Sep", revenue: 19800, expenses: 11200, profit: 8600 },
  { month: "Oct", revenue: 26500, expenses: 16800, profit: 9700 },
  { month: "Nov", revenue: 24300, expenses: 15200, profit: 9100 },
  { month: "Dec", revenue: 31200, expenses: 19500, profit: 11700 },
]

const yearlyData = [
  { year: "2021", revenue: 185000, expenses: 124000, profit: 61000 },
  { year: "2022", revenue: 220000, expenses: 142000, profit: 78000 },
  { year: "2023", revenue: 268000, expenses: 165000, profit: 103000 },
  { year: "2024", revenue: 315000, expenses: 188000, profit: 127000 },
]

function exportToCSV(data: Record<string, unknown>[], filename: string) {
  if (data.length === 0) return
  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers.map((h) => {
        const val = row[h]
        return typeof val === "string" && val.includes(",") ? `"${val}"` : val
      }).join(",")
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = `${filename}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

export function ReportsPage() {
  const [period, setPeriod] = useState("monthly")
  const [selectedYear, setSelectedYear] = useState("2024")

  const totalSales = invoices.filter((i) => i.type === "invoice").reduce((sum, i) => sum + i.grandTotal, 0)
  const totalPurchases = purchaseOrders.reduce((sum, po) => sum + po.grandTotal, 0)
  const totalVatCollected = invoices.reduce((sum, i) => sum + i.totalVat, 0)
  const totalVatPaid = purchaseOrders.reduce((sum, po) => sum + po.totalVat, 0)
  const netVat = totalVatCollected - totalVatPaid

  const exportSalesReport = () => {
    const data = invoices.map((inv) => ({
      "Invoice #": inv.invoiceNumber,
      Type: inv.type,
      Customer: inv.customerName,
      Date: inv.date,
      "Due Date": inv.dueDate,
      Subtotal: inv.subtotal,
      "VAT Amount": inv.totalVat,
      "Grand Total": inv.grandTotal,
      Status: inv.status,
      Currency: inv.currency,
    }))
    exportToCSV(data, `sales-report-${selectedYear}`)
  }

  const exportPurchaseReport = () => {
    const data = purchaseOrders.map((po) => ({
      "PO #": po.poNumber,
      Supplier: po.supplierName,
      Date: po.date,
      "Expected Delivery": po.expectedDelivery,
      Subtotal: po.subtotal,
      "VAT Amount": po.totalVat,
      "Grand Total": po.grandTotal,
      Status: po.status,
    }))
    exportToCSV(data, `purchase-report-${selectedYear}`)
  }

  const exportInventoryReport = () => {
    const data = products.map((p) => ({
      SKU: p.sku,
      Product: p.name,
      Category: p.category,
      "Stock Qty": p.stockQuantity,
      Unit: p.baseUnit,
      "Base Price": p.basePrice,
      "Selling Price": p.sellingPrice,
      "Foreign Price": p.foreignerPrice,
      "VAT Rate": `${p.vatRate}%`,
      "Reorder Level": p.reorderLevel,
      "Stock Value": p.stockQuantity * p.basePrice,
    }))
    exportToCSV(data, `inventory-report-${selectedYear}`)
  }

  const exportBankReport = () => {
    const data = bankTransactions.map((t) => ({
      Date: t.date,
      Description: t.description,
      Reference: t.reference,
      Type: t.type,
      Category: t.category,
      Amount: t.amount,
      Balance: t.balance,
    }))
    exportToCSV(data, `bank-ledger-${selectedYear}`)
  }

  const exportVatReport = () => {
    const data = [
      { "Description": "Total VAT Collected (Sales)", "Amount (AED)": totalVatCollected },
      { "Description": "Total VAT Paid (Purchases)", "Amount (AED)": totalVatPaid },
      { "Description": "Net VAT Payable", "Amount (AED)": netVat },
    ]
    exportToCSV(data, `vat-report-${selectedYear}`)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reports</h2>
          <p className="text-sm text-muted-foreground">Generate monthly and yearly reports in Excel/CSV format</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
              <SelectItem value="2022">2022</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(totalSales)}</p>
                <div className="flex items-center gap-1 text-xs text-success">
                  <TrendingUp className="size-3" /> +12.5% vs last year
                </div>
              </div>
              <div className="rounded-lg bg-primary/10 p-2.5"><DollarSign className="size-5 text-primary" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(totalPurchases)}</p>
                <div className="flex items-center gap-1 text-xs text-destructive">
                  <TrendingUp className="size-3" /> +8.2% vs last year
                </div>
              </div>
              <div className="rounded-lg bg-destructive/10 p-2.5"><ShoppingCart className="size-5 text-destructive" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Net VAT Payable</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(netVat)}</p>
                <p className="text-xs text-muted-foreground">Collected: {formatCurrency(totalVatCollected)}</p>
              </div>
              <div className="rounded-lg bg-warning/10 p-2.5"><BarChart3 className="size-5 text-warning" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inventory Value</p>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(products.reduce((sum, p) => sum + p.stockQuantity * p.basePrice, 0))}
                </p>
                <p className="text-xs text-muted-foreground">{products.length} products</p>
              </div>
              <div className="rounded-lg bg-success/10 p-2.5"><Package className="size-5 text-success" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="monthly" className="gap-4">
        <TabsList>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="yearly">Yearly</TabsTrigger>
        </TabsList>
        <TabsContent value="monthly">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Monthly Revenue & Expenses ({selectedYear})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRevenueData} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                    <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--foreground)" }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Bar dataKey="revenue" fill="var(--chart-1)" radius={[4, 4, 0, 0]} name="Revenue" />
                    <Bar dataKey="expenses" fill="var(--chart-3)" radius={[4, 4, 0, 0]} name="Expenses" />
                    <Bar dataKey="profit" fill="var(--chart-2)" radius={[4, 4, 0, 0]} name="Profit" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="yearly">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Yearly Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={yearlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="year" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                    <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--foreground)" }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Line type="monotone" dataKey="revenue" stroke="var(--chart-1)" strokeWidth={2} name="Revenue" />
                    <Line type="monotone" dataKey="expenses" stroke="var(--chart-3)" strokeWidth={2} name="Expenses" />
                    <Line type="monotone" dataKey="profit" stroke="var(--chart-2)" strokeWidth={2} name="Profit" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileSpreadsheet className="size-5" /> Export Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Sales Report", description: "All invoices, proforma, delivery notes with VAT details", action: exportSalesReport, color: "bg-primary/10 text-primary" },
              { title: "Purchase Report", description: "All local purchase orders with supplier details", action: exportPurchaseReport, color: "bg-chart-2/10 text-chart-2" },
              { title: "Inventory Report", description: "Stock levels, pricing, unit conversions", action: exportInventoryReport, color: "bg-success/10 text-success" },
              { title: "Bank Ledger Report", description: "All transactions with running balance", action: exportBankReport, color: "bg-chart-3/10 text-chart-3" },
              { title: "VAT Report", description: "VAT collected, paid, and net payable summary", action: exportVatReport, color: "bg-warning/10 text-warning" },
            ].map((report) => (
              <div key={report.title} className="flex items-start justify-between rounded-lg border p-4">
                <div className="flex-1">
                  <h4 className="font-medium text-foreground">{report.title}</h4>
                  <p className="mt-1 text-xs text-muted-foreground">{report.description}</p>
                </div>
                <Button variant="outline" size="sm" onClick={report.action} className="ml-3 shrink-0">
                  <Download className="mr-1 size-3.5" /> CSV
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly Breakdown ({selectedYear})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Expenses</TableHead>
                <TableHead className="text-right">Profit</TableHead>
                <TableHead className="text-right">Margin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlyRevenueData.map((row) => (
                <TableRow key={row.month}>
                  <TableCell className="font-medium">{row.month}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.revenue)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.expenses)}</TableCell>
                  <TableCell className="text-right font-semibold text-success">{formatCurrency(row.profit)}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline">{((row.profit / row.revenue) * 100).toFixed(1)}%</Badge>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold">
                <TableCell>Total</TableCell>
                <TableCell className="text-right">{formatCurrency(monthlyRevenueData.reduce((s, r) => s + r.revenue, 0))}</TableCell>
                <TableCell className="text-right">{formatCurrency(monthlyRevenueData.reduce((s, r) => s + r.expenses, 0))}</TableCell>
                <TableCell className="text-right text-success">{formatCurrency(monthlyRevenueData.reduce((s, r) => s + r.profit, 0))}</TableCell>
                <TableCell className="text-right">
                  <Badge>{((monthlyRevenueData.reduce((s, r) => s + r.profit, 0) / monthlyRevenueData.reduce((s, r) => s + r.revenue, 0)) * 100).toFixed(1)}%</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
