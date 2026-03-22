"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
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
import {
  Plus,
  Search,
  Eye,
  Trash2,
  FileDown,
  AlertCircle,
} from "lucide-react"
import type { Customer, Invoice, InvoiceItem, Product } from "@/lib/types"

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


interface SalesPageProps {
  filterType?: "invoice" | "proforma" | "delivery-note"
}

export function SalesPage({ filterType }: SalesPageProps) {
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [invoiceList, setInvoiceList] = useState<Invoice[]>([])
  const [customers, setCustomerList] = useState<Customer[]>([])
  const [products, setProductList] = useState<Product[]>([])
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [newType, setNewType] = useState<Invoice["type"]>(filterType || "invoice")
  const [newCustomerId, setNewCustomerId] = useState("")
  const [newItems, setNewItems] = useState<InvoiceItem[]>([])
  const [newNotes, setNewNotes] = useState("")
  const [newDueDate, setNewDueDate] = useState("")

    const fetchInvoice = async() => {
    try {
      setLoading(true)
      const res = await fetch("/api/invoices")
      const data = await res.json()
      setInvoiceList(data.content)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

   const fetchCustomers = async() => {
    try {
      setLoading(true)
      const res = await fetch("/api/customers")
      const data = await res.json()
      setCustomerList(data.content)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  const fetchProducts = async() => {
    try {
      setLoading(true)
      const res = await fetch("/api/products")
      const data = await res.json()
      setProductList(data.content)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }
   useEffect(() => {
   fetchInvoice()
   fetchCustomers()
   fetchProducts()
    
  }, [])

  useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(search);
  }, 300);

  return () => clearTimeout(timer);
}, [search]);

 const filtered = invoiceList.filter((inv) => {
  const matchesType = !filterType || inv.type === filterType;

  const query = debouncedSearch?.toLowerCase() || "";

  const matchesSearch =
    inv.invoiceNumber?.toLowerCase().includes(query) ||
    inv.customerName?.toLowerCase().includes(query);
    return matchesType && matchesSearch;
});

  const typeLabel = filterType === "proforma"
    ? "Proforma Invoice"
    : filterType === "delivery-note"
      ? "Delivery Note"
      : filterType === "invoice"
        ? "Invoice"
        : "Sales Document"

  const selectedCustomer = customers.find((c) => c.id === newCustomerId)

  const addItem = () => {
    setNewItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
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

          // Apply customer-specific pricing
          if (selectedCustomer?.type === "foreigner") {
            item.unitPrice = product.foreignerPrice
          } else {
            item.unitPrice = product.sellingPrice
          }
        }
      }

      if (field === "unit") {
        const product = products.find((p) => p.id === item.productId)
        if (product) {
          const conversion = product.unitConversions.find(
            (c) => c.toUnit === value
          )
          if (conversion) {
            item.conversionFactor = conversion.factor
            // Convert price: if base is KG at 65 AED and 1 KG = 50 PCS, then per PCS = 65/50
            const basePrice =
              selectedCustomer?.type === "foreigner"
                ? product.foreignerPrice
                : product.sellingPrice
            item.unitPrice = Number((basePrice / conversion.factor).toFixed(4))
          } else {
            item.conversionFactor = 1
            item.unitPrice =
              selectedCustomer?.type === "foreigner"
                ? product.foreignerPrice
                : product.sellingPrice
          }
        }
      }

      // Recalculate totals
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
      units.push({
        label: `${conv.toUnit} (1 ${product.baseUnit} = ${conv.factor} ${conv.toUnit})`,
        value: conv.toUnit,
      })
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
    return {
      subtotal,
      totalVat,
      totalDiscount,
      grandTotal: subtotal + totalVat,
    }
  }

  const handleCreate = async() => {
    try {
      setLoading(true);
    const totals = calculateTotals()
    const prefix = newType === "proforma" ? "PI" : newType === "delivery-note" ? "DN" : "INV"
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `${prefix}-${new Date().getFullYear()}-${String(invoiceList.length + 1).padStart(3, "0")}`,
      type: newType,
      customerId: newCustomerId,
      customerName: selectedCustomer?.name || "",
      date: new Date().toISOString().split("T")[0],
      dueDate: newDueDate || new Date().toISOString().split("T")[0],
      items: newItems,
      ...totals,
      status: "draft",
      notes: newNotes,
      currency: "AED",
    }
    
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newInvoice),
    })

    const saved = await res.json()
     const newData = saved.content || saved;

  setInvoiceList((prev) => [newData, ...prev])
  await fetchInvoice()
    setDialogOpen(false)
    // reset form
    resetForm()
  } catch (err) {
    console.error("Create error", err)
  }finally {
    setLoading(false);
  }
    
  }

  const resetForm = () => {
    setNewCustomerId("")
    setNewItems([])
    setNewNotes("")
    setNewDueDate("")
    setNewType(filterType || "invoice")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{typeLabel}s</h2>
          <p className="text-sm text-muted-foreground">
            Manage {typeLabel.toLowerCase()}s with UAE VAT (5%) and unit conversion
          </p>
        </div>
        <Button onClick={() => { resetForm(); setDialogOpen(true) }}>
          <Plus className="mr-2 size-4" /> New {typeLabel}
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={`Search ${typeLabel.toLowerCase()}s...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Number</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                <TableHead className="text-right">VAT (5%)</TableHead>
                <TableHead className="text-right">Grand Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    No {typeLabel.toLowerCase()}s found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">{inv.invoiceNumber}</TableCell>
                    <TableCell>{inv.customerName}</TableCell>
                    <TableCell>{new Date(inv.date).toLocaleDateString("en-GB")}</TableCell>
                    <TableCell className="text-right">{formatCurrency(inv.subtotal)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(inv.totalVat)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatCurrency(inv.grandTotal)}</TableCell>
                    <TableCell><StatusBadge status={inv.status} /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          onClick={() => { setSelectedInvoice(inv); setViewDialogOpen(true) }}
                        >
                          <Eye className="size-3.5" />
                          <span className="sr-only">View</span>
                        </Button>
                        <Button variant="ghost" size="icon" className="size-8">
                          <FileDown className="size-3.5" />
                          <span className="sr-only">Download</span>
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
            <DialogTitle>Create New {typeLabel}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {!filterType && (
                <div className="flex flex-col gap-1.5">
                  <Label>Document Type</Label>
                  <Select value={newType} onValueChange={(v) => setNewType(v as Invoice["type"])}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="invoice">Invoice</SelectItem>
                      <SelectItem value="proforma">Proforma Invoice</SelectItem>
                      <SelectItem value="delivery-note">Delivery Note</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="flex flex-col gap-1.5">
                <Label>Customer</Label>
                <Select value={newCustomerId} onValueChange={setNewCustomerId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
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
                <Label>Due Date</Label>
                <Input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} />
              </div>
            </div>

            {selectedCustomer?.type === "foreigner" && (
              <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3">
                <AlertCircle className="size-4 text-warning" />
                <span className="text-sm text-warning-foreground">
                  Foreign customer detected. Prices adjusted by +{selectedCustomer.priceAdjustment}%
                </span>
              </div>
            )}

            {/* Items */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Line Items</Label>
                <Button variant="outline" size="sm" onClick={addItem}>
                  <Plus className="mr-1 size-3.5" /> Add Item
                </Button>
              </div>

              {newItems.map((item, index) => (
                <Card key={item.id} className="border-dashed">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <Label className="text-xs">Product</Label>
                        <Select
                          value={item.productId}
                          onValueChange={(v) => updateItem(index, "productId", v)}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((p) => (
                              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs">Unit</Label>
                        <Select
                          value={item.unit}
                          onValueChange={(v) => updateItem(index, "unit", v)}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Unit" />
                          </SelectTrigger>
                          <SelectContent>
                            {getAvailableUnits(item.productId).map((u) => (
                              <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs">Qty</Label>
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs">Unit Price (AED)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) => updateItem(index, "unitPrice", Number(e.target.value))}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs">Discount %</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={item.discount}
                            onChange={(e) => updateItem(index, "discount", Number(e.target.value))}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 shrink-0 text-destructive hover:text-destructive"
                            onClick={() => removeItem(index)}
                          >
                            <Trash2 className="size-3.5" />
                            <span className="sr-only">Remove item</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {item.baseUnit && item.unit !== item.baseUnit
                          ? `Base: ${item.baseUnit} | Conversion: 1 ${item.baseUnit} = ${item.conversionFactor} ${item.unit}`
                          : item.baseUnit
                            ? `Unit: ${item.baseUnit}`
                            : ""}
                      </span>
                      <span className="font-medium text-foreground">
                        Line Total: {formatCurrency(item.total)} + VAT {formatCurrency(item.vatAmount)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Totals */}
            {newItems.length > 0 && (
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex flex-col items-end gap-1 text-sm">
                    <div className="flex items-center gap-8">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span className="font-medium">{formatCurrency(calculateTotals().subtotal)}</span>
                    </div>
                    {calculateTotals().totalDiscount > 0 && (
                      <div className="flex items-center gap-8">
                        <span className="text-muted-foreground">Discount:</span>
                        <span className="font-medium text-destructive">-{formatCurrency(calculateTotals().totalDiscount)}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-8">
                      <span className="text-muted-foreground">VAT (5%):</span>
                      <span className="font-medium">{formatCurrency(calculateTotals().totalVat)}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-8 border-t pt-2">
                      <span className="font-semibold">Grand Total:</span>
                      <span className="text-lg font-bold text-primary">{formatCurrency(calculateTotals().grandTotal)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col gap-1.5">
              <Label>Notes</Label>
              <Textarea
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Additional notes..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleCreate}
              disabled={!newCustomerId || newItems.length === 0}
            >
              Create {typeLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedInvoice?.invoiceNumber}</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Customer:</span>
                  <p className="font-medium">{selectedInvoice.customerName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Date:</span>
                  <p className="font-medium">{new Date(selectedInvoice.date).toLocaleDateString("en-GB")}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Due Date:</span>
                  <p className="font-medium">{new Date(selectedInvoice.dueDate).toLocaleDateString("en-GB")}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <div className="mt-0.5"><StatusBadge status={selectedInvoice.status} /></div>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">VAT</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedInvoice.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.productName}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.vatAmount)}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex flex-col items-end gap-1 border-t pt-3 text-sm">
                <div className="flex gap-8">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span>{formatCurrency(selectedInvoice.subtotal)}</span>
                </div>
                <div className="flex gap-8">
                  <span className="text-muted-foreground">VAT (5%):</span>
                  <span>{formatCurrency(selectedInvoice.totalVat)}</span>
                </div>
                <div className="flex gap-8 border-t pt-1 font-bold">
                  <span>Grand Total:</span>
                  <span className="text-primary">{formatCurrency(selectedInvoice.grandTotal)}</span>
                </div>
              </div>

              {selectedInvoice.notes && (
                <div className="rounded-lg bg-muted/50 p-3 text-sm">
                  <span className="font-medium">Notes: </span>
                  {selectedInvoice.notes}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
