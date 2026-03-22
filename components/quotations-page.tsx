"use client"

import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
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
import { Plus, Search, FileDown, Eye, Trash2, FileText, AlertCircle } from "lucide-react"
// import { company } from "@/lib/data"
import type { Quotation, InvoiceItem, Customer, Product, Company } from "@/lib/types"

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED", minimumFractionDigits: 2 }).format(amount)
}

function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "accepted" ? "default" : status === "rejected" || status === "expired" ? "destructive" : "secondary"
  return <Badge variant={variant} className="capitalize">{status}</Badge>
}

export function QuotationsPage() {
  // const [quotationList, setQuotationList] = useState(initialQuotations)
  const [quotationList, setQuotationList] = useState<Quotation[]>([])
  const [customers, setCustomerList] = useState<Customer[]>([])
  const [products, setProductList] = useState<Product[]>([])
  const [company, setCompany] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false)
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null)
  const [newCustomerId, setNewCustomerId] = useState("")
  const [newValidUntil, setNewValidUntil] = useState("")
  const [newItems, setNewItems] = useState<InvoiceItem[]>([])
  const [newNotes, setNewNotes] = useState("")
  const [newTerms, setNewTerms] = useState("Payment within 30 days of delivery. Prices valid for 30 days.")

  const fetchQuotation = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/quotations")
      const data = await res.json()
      console.log("ddddddddddddd", data)
      setQuotationList(data.content)
      console.log("quotation:", quotationList)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/customers")
      const data = await res.json()
      setCustomerList(data.content)
      console.log("customer:", customers)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/products")
      const data = await res.json()
      setProductList(data.content)
      console.log("product:", products)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  const fetchCompany = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/company")
      const data = await res.json()
      setCompany(data.content)
      console.log("company:", company)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuotation()
    fetchCustomers()
    fetchProducts()
    fetchCompany()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => clearTimeout(timer)
  }, [search])

  // 🔹 FILTER
  const filtered = quotationList.filter(q => {
    const query = debouncedSearch.toLowerCase()
    return (
      q.quotationNumber?.toLowerCase().includes(query) ||
      q.customerName?.toLowerCase().includes(query)
    )
  })

  const selectedCustomer = customers.find((c: any) => c.id === newCustomerId)

  const addItem = () => {
    setNewItems((prev) => [
      ...prev,
      {
        id: `qi-${Date.now()}`,
        productId: "",
        productName: "",
        description: "",
        quantity: 1,
        unit: "",
        unitPrice: 0,
        baseUnit: "",
        conversionFactor: 1,
        discount: 0,
        vatRate: 5,
        vatAmount: 0,
        total: 0,
      },
    ])
  }

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    setNewItems((prev) => {
      const updated = [...prev]
      const item = { ...updated[index], [field]: value }
      if (field === "productId") {
        const product = products.find((p) => p.id === value)
        if (product) {
          item.productName = product.name
          item.description = product.description
          item.baseUnit = product.baseUnit
          item.unit = product.baseUnit
          item.conversionFactor = 1
          item.vatRate = product.vatRate
          item.unitPrice = selectedCustomer?.type === "foreigner" ? product.foreignerPrice : product.sellingPrice
        }
      }
      if (field === "unit") {
        const product = products.find((p) => p.id === item.productId)
        if (product) {
          const conversion = product.unitConversions.find((c) => c.toUnit === value)
          if (conversion) {
            item.conversionFactor = conversion.factor
            const basePrice = selectedCustomer?.type === "foreigner" ? product.foreignerPrice : product.sellingPrice
            item.unitPrice = Number((basePrice / conversion.factor).toFixed(4))
          } else {
            item.conversionFactor = 1
            item.unitPrice = selectedCustomer?.type === "foreigner" ? product.foreignerPrice : product.sellingPrice
          }
        }
      }
      const subtotal = item.quantity * item.unitPrice
      const discountAmount = subtotal * (item.discount / 100)
      const afterDiscount = subtotal - discountAmount
      item.vatAmount = Number((afterDiscount * (item.vatRate / 100)).toFixed(2))
      item.total = Number(afterDiscount.toFixed(2))
      updated[index] = item
      return updated
    })
  }

  const removeItem = (index: number) => {
    setNewItems((prev) => prev.filter((_, i) => i !== index))
  }

  const getAvailableUnits = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return []
    const units = [{ label: product.baseUnit, value: product.baseUnit }]
    product.unitConversions.forEach((conv) => {
      units.push({ label: `${conv.toUnit} (1 ${product.baseUnit} = ${conv.factor} ${conv.toUnit})`, value: conv.toUnit })
    })
    return units
  }

  const calculateTotals = () => {
    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0)
    const totalVat = newItems.reduce((sum, item) => sum + item.vatAmount, 0)
    const totalDiscount = newItems.reduce((sum, item) => {
      const sub = item.quantity * item.unitPrice
      return sum + sub * (item.discount / 100)
    }, 0)
    return { subtotal, totalVat, totalDiscount, grandTotal: subtotal + totalVat }
  }

  const handleCreate = async () => {
    const totals = calculateTotals()
    const newQuotation: Quotation = {
      id: `qt-${Date.now()}`,
      quotationNumber: `QT-${new Date().getFullYear()}-${String(quotationList.length + 1).padStart(3, "0")}`,
      customerId: newCustomerId,
      customerName: selectedCustomer?.name || "",
      date: new Date().toISOString().split("T")[0],
      validUntil: newValidUntil,
      items: newItems,
      ...totals,
      status: "draft",
      notes: newNotes,
      terms: newTerms,
    }

    try {
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newQuotation),
      })

      const saved = await res.json()

      setQuotationList(prev => [saved, ...prev])
      setDialogOpen(false)

      // reset form
      resetForm()
      await fetchQuotation();
    } catch (err) {
      console.error("Create error", err)
    }

  }

  const resetForm = () => {
    setNewCustomerId("")
    setNewItems([])
    setNewNotes("")
    setNewValidUntil("")
    setNewTerms("Payment within 30 days of delivery. Prices valid for 30 days.")
  }

  const openPdfPreview = (q: Quotation) => {
    setSelectedQuotation(q)
    setPdfDialogOpen(true)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Quotations</h2>
          <p className="text-sm text-muted-foreground">Prepare and export quotations as PDF</p>
        </div>
        <Button onClick={() => { resetForm(); setDialogOpen(true) }}>
          <Plus className="mr-2 size-4" /> New Quotation
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search quotations..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quotation #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Valid Until</TableHead>
                <TableHead className="text-right">Grand Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-28">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">Loading...</TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">No data</TableCell>
                </TableRow>
              ) : (
                filtered.map(q => (
                  <TableRow key={q.id}>
                    <TableCell className="font-medium">{q.quotationNumber}</TableCell>
                    <TableCell>{q.customerName}</TableCell>
                    <TableCell>{new Date(q.date).toLocaleDateString("en-GB")}</TableCell>
                    <TableCell>{new Date(q.validUntil).toLocaleDateString("en-GB")}</TableCell>
                    <TableCell className="text-right font-semibold">{formatCurrency(q.grandTotal)}</TableCell>
                    <TableCell><StatusBadge status={q.status} /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => openPdfPreview(q)}>
                          <Eye className="size-3.5" />
                          <span className="sr-only">Preview</span>
                        </Button>
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => openPdfPreview(q)}>
                          <FileDown className="size-3.5" />
                          <span className="sr-only">Export PDF</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create Quotation</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>Customer</Label>
                <Select value={newCustomerId} onValueChange={setNewCustomerId}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Select customer" /></SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} {c.type === "foreigner" ? `(+${c.priceAdjustment}%)` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Valid Until</Label>
                <Input type="date" value={newValidUntil} onChange={(e) => setNewValidUntil(e.target.value)} />
              </div>
            </div>

            {selectedCustomer?.type === "foreigner" && (
              <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3">
                <AlertCircle className="size-4 text-warning" />
                <span className="text-sm text-warning-foreground">Foreign customer pricing (+{selectedCustomer.priceAdjustment}%)</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Line Items</Label>
              <Button variant="outline" size="sm" onClick={addItem}><Plus className="mr-1 size-3.5" /> Add Item</Button>
            </div>

            {newItems.map((item, index) => (
              <Card key={item.id} className="border-dashed">
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <Label className="text-xs">Product</Label>
                      <Select value={item.productId} onValueChange={(v: any) => updateItem(index, "productId", v)}>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          {products.map((p) => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs">Unit</Label>
                      <Select value={item.unit} onValueChange={(v: any) => updateItem(index, "unit", v)}>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Unit" /></SelectTrigger>
                        <SelectContent>
                          {getAvailableUnits(item.productId).map((u) => (<SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs">Qty</Label>
                      <Input type="number" min={1} value={item.quantity} onChange={(e) => updateItem(index, "quantity", Number(e.target.value))} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs">Price (AED)</Label>
                      <Input type="number" step="0.01" value={item.unitPrice} onChange={(e) => updateItem(index, "unitPrice", Number(e.target.value))} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs">Discount %</Label>
                      <div className="flex items-center gap-2">
                        <Input type="number" min={0} max={100} value={item.discount} onChange={(e) => updateItem(index, "discount", Number(e.target.value))} />
                        <Button variant="ghost" size="icon" className="size-8 shrink-0 text-destructive hover:text-destructive" onClick={() => removeItem(index)}>
                          <Trash2 className="size-3.5" /><span className="sr-only">Remove</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-right text-xs text-muted-foreground">
                    Line: {formatCurrency(item.total)} + VAT {formatCurrency(item.vatAmount)}
                  </div>
                </CardContent>
              </Card>
            ))}

            {newItems.length > 0 && (
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex flex-col items-end gap-1 text-sm">
                    <div className="flex gap-8"><span className="text-muted-foreground">Subtotal:</span><span className="font-medium">{formatCurrency(calculateTotals().subtotal)}</span></div>
                    <div className="flex gap-8"><span className="text-muted-foreground">VAT (5%):</span><span className="font-medium">{formatCurrency(calculateTotals().totalVat)}</span></div>
                    <div className="flex gap-8 border-t pt-2 font-bold"><span>Grand Total:</span><span className="text-primary">{formatCurrency(calculateTotals().grandTotal)}</span></div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col gap-1.5">
              <Label>Terms & Conditions</Label>
              <Textarea value={newTerms} onChange={(e) => setNewTerms(e.target.value)} rows={3} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Notes</Label>
              <Textarea value={newNotes} onChange={(e) => setNewNotes(e.target.value)} placeholder="Notes..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newCustomerId || newItems.length === 0}>Create Quotation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PDF Preview Dialog */}
      <Dialog open={pdfDialogOpen} onOpenChange={setPdfDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="size-5" /> Quotation PDF Preview
            </DialogTitle>
          </DialogHeader>
          {selectedQuotation && (
            <div className="rounded-lg border bg-card p-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-foreground">{company[0].name}</h3>
                  <p className="text-sm text-muted-foreground">{company[0].address}</p>
                  <p className="text-sm text-muted-foreground">{company[0].city}, {company[0].country}</p>
                  <p className="text-sm text-muted-foreground">TRN: {company[0].trn}</p>
                </div>
                <div className="text-right">
                  <h2 className="text-2xl font-bold text-primary">QUOTATION</h2>
                  <p className="text-sm font-medium">{selectedQuotation.quotationNumber}</p>
                  <p className="text-xs text-muted-foreground">Date: {new Date(selectedQuotation.date).toLocaleDateString("en-GB")}</p>
                  <p className="text-xs text-muted-foreground">Valid Until: {new Date(selectedQuotation.validUntil).toLocaleDateString("en-GB")}</p>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="mb-4">
                <p className="text-sm font-semibold">To:</p>
                <p className="text-sm font-medium">{selectedQuotation.customerName}</p>
                {(() => {
                  const cust = customers.find((c) => c.id === selectedQuotation.customerId)
                  return cust ? (
                    <>
                      <p className="text-xs text-muted-foreground">{cust.address}</p>
                      <p className="text-xs text-muted-foreground">{cust.city}, {cust.country}</p>
                      <p className="text-xs text-muted-foreground">TRN: {cust.trn}</p>
                    </>
                  ) : null
                })()}
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">#</TableHead>
                    <TableHead className="text-xs">Description</TableHead>
                    <TableHead className="text-xs">Qty</TableHead>
                    <TableHead className="text-xs">Unit</TableHead>
                    <TableHead className="text-right text-xs">Rate (AED)</TableHead>
                    <TableHead className="text-right text-xs">VAT (AED)</TableHead>
                    <TableHead className="text-right text-xs">Amount (AED)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedQuotation.items.map((item, i) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-xs">{i + 1}</TableCell>
                      <TableCell className="text-xs font-medium">{item.productName}<br /><span className="text-muted-foreground">{item.description}</span></TableCell>
                      <TableCell className="text-xs">{item.quantity}</TableCell>
                      <TableCell className="text-xs">{item.unit}</TableCell>
                      <TableCell className="text-right text-xs">{formatCurrency(item.unitPrice)}</TableCell>
                      <TableCell className="text-right text-xs">{formatCurrency(item.vatAmount)}</TableCell>
                      <TableCell className="text-right text-xs font-medium">{formatCurrency(item.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-4 flex flex-col items-end gap-1 text-sm">
                <div className="flex gap-6"><span className="text-muted-foreground">Subtotal:</span><span>{formatCurrency(selectedQuotation.subtotal)}</span></div>
                <div className="flex gap-6"><span className="text-muted-foreground">VAT (5%):</span><span>{formatCurrency(selectedQuotation.totalVat)}</span></div>
                <Separator className="my-1 w-48" />
                <div className="flex gap-6 text-base font-bold"><span>Grand Total:</span><span className="text-primary">{formatCurrency(selectedQuotation.grandTotal)}</span></div>
              </div>
              {selectedQuotation.terms && (
                <div className="mt-4 rounded-lg bg-muted/50 p-3">
                  <p className="text-xs font-semibold">Terms & Conditions:</p>
                  <p className="text-xs text-muted-foreground">{selectedQuotation.terms}</p>
                </div>
              )}
              {selectedQuotation.notes && (
                <div className="mt-2 text-xs text-muted-foreground">
                  <span className="font-medium">Notes: </span>{selectedQuotation.notes}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPdfDialogOpen(false)}>Close</Button>
            <Button onClick={handlePrint}><FileDown className="mr-2 size-4" /> Print / Save as PDF</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
