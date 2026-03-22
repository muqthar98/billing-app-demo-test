"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, Search, ArrowUpRight, ArrowDownRight, Wallet } from "lucide-react"
import { bankTransactions as initialTransactions } from "@/lib/data"
import type { BankTransaction } from "@/lib/types"

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED", minimumFractionDigits: 2 }).format(amount)
}

const categories = [
  "Sales Receipt",
  "Purchase Payment",
  "Rent",
  "Salaries",
  "Utilities",
  "Petty Cash",
  "Other",
]

export function BankLedgerPage() {
  const [transactions, setTransactions] = useState(initialTransactions)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newTransaction, setNewTransaction] = useState<Partial<BankTransaction>>({
    type: "credit",
    category: "Other",
    amount: 0,
    description: "",
    reference: "",
    date: new Date().toISOString().split("T")[0],
  })

  const filtered = transactions.filter((t) => {
    const matchesSearch =
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.reference.toLowerCase().includes(search.toLowerCase())
    const matchesType = typeFilter === "all" || t.type === typeFilter
    return matchesSearch && matchesType
  })

  const currentBalance = transactions[transactions.length - 1]?.balance ?? 0
  const totalCredits = transactions.filter((t) => t.type === "credit").reduce((sum, t) => sum + t.amount, 0)
  const totalDebits = transactions.filter((t) => t.type === "debit").reduce((sum, t) => sum + t.amount, 0)

  const handleAdd = () => {
    const lastBalance = transactions[transactions.length - 1]?.balance ?? 0
    const amount = newTransaction.amount || 0
    const balance = newTransaction.type === "credit" ? lastBalance + amount : lastBalance - amount
    const transaction: BankTransaction = {
      id: `bt-${Date.now()}`,
      date: newTransaction.date || new Date().toISOString().split("T")[0],
      description: newTransaction.description || "",
      reference: newTransaction.reference || "",
      type: newTransaction.type as "credit" | "debit",
      amount,
      balance,
      category: newTransaction.category || "Other",
    }
    setTransactions((prev) => [...prev, transaction])
    setDialogOpen(false)
    setNewTransaction({
      type: "credit",
      category: "Other",
      amount: 0,
      description: "",
      reference: "",
      date: new Date().toISOString().split("T")[0],
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Bank Ledger</h2>
          <p className="text-sm text-muted-foreground">Track all bank transactions and balances</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" /> New Transaction
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-primary/10 p-3">
              <Wallet className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Balance</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(currentBalance)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-success/10 p-3">
              <ArrowUpRight className="size-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Credits</p>
              <p className="text-2xl font-bold text-success">{formatCurrency(totalCredits)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-destructive/10 p-3">
              <ArrowDownRight className="size-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Debits</p>
              <p className="text-2xl font-bold text-destructive">{formatCurrency(totalDebits)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              {["all", "credit", "debit"].map((type) => (
                <Button
                  key={type}
                  variant={typeFilter === type ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTypeFilter(type)}
                  className="capitalize"
                >
                  {type === "all" ? "All" : type}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{new Date(t.date).toLocaleDateString("en-GB")}</TableCell>
                  <TableCell className="max-w-xs">
                    <p className="truncate font-medium text-foreground">{t.description}</p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{t.reference}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{t.category}</Badge>
                  </TableCell>
                  <TableCell>
                    {t.type === "credit" ? (
                      <div className="flex items-center gap-1 text-success">
                        <ArrowUpRight className="size-3.5" />
                        <span className="text-sm font-medium">Credit</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-destructive">
                        <ArrowDownRight className="size-3.5" />
                        <span className="text-sm font-medium">Debit</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className={`text-right font-semibold ${t.type === "credit" ? "text-success" : "text-destructive"}`}>
                    {t.type === "credit" ? "+" : "-"}{formatCurrency(t.amount)}
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(t.balance)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Transaction</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Type</Label>
                <Select
                  value={newTransaction.type}
                  onValueChange={(v) => setNewTransaction((prev) => ({ ...prev, type: v as "credit" | "debit" }))}
                >
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="credit">Credit (Income)</SelectItem>
                    <SelectItem value="debit">Debit (Expense)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) => setNewTransaction((prev) => ({ ...prev, date: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Description</Label>
              <Input
                value={newTransaction.description}
                onChange={(e) => setNewTransaction((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Transaction description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Reference</Label>
                <Input
                  value={newTransaction.reference}
                  onChange={(e) => setNewTransaction((prev) => ({ ...prev, reference: e.target.value }))}
                  placeholder="REF-001"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Category</Label>
                <Select
                  value={newTransaction.category}
                  onValueChange={(v) => setNewTransaction((prev) => ({ ...prev, category: v }))}
                >
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Amount (AED)</Label>
              <Input
                type="number"
                step="0.01"
                min={0}
                value={newTransaction.amount}
                onChange={(e) => setNewTransaction((prev) => ({ ...prev, amount: Number(e.target.value) }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Add Transaction</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
