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
import { Plus, Search, Eye, Trash2 } from "lucide-react"
// import { purchaseOrders as initialPOs } from "@/lib/data"
import type { PurchaseOrder, PurchaseOrderItem, Product, Supplier } from "@/lib/types"

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(amount)
}

function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "received"
      ? "default"
      : status === "cancelled"
        ? "destructive"
        : "secondary"
  return (
    <Badge variant={variant} className="capitalize">
      {status}
    </Badge>
  )
}

export function PurchaseOrdersPage() {
  const [poList, setPoList] = useState<PurchaseOrder[]>([])
  const [products, setProductList] = useState<Product[]>([]);
  const [suppliers, setSupplierList] = useState<Supplier[]>([]);
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null)
  const [newSupplierId, setNewSupplierId] = useState("")
  const [newExpectedDelivery, setNewExpectedDelivery] = useState("")
  const [newItems, setNewItems] = useState<PurchaseOrderItem[]>([])
  const [newNotes, setNewNotes] = useState("")
  const [loading, setLoading] = useState(true)
  const [debouncedSearch, setDebouncedSearch] = useState("")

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

  const fetchSuppliers = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/suppliers")
      const data = await res.json()
      setSupplierList(data.content)
      console.log("supplier:", suppliers)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  const fetchPurchaseOrders = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/purchase-orders")
      const data = await res.json()
      setPoList(data.content)
      console.log("poList:", poList)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts();
    fetchSuppliers();
    fetchPurchaseOrders();
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => clearTimeout(timer)
  }, [search])


  const filtered = poList.filter(po => {
    const query = debouncedSearch.toLowerCase()
    return (
      po.poNumber?.toLowerCase().includes(query) ||
      po.supplierName?.toLowerCase().includes(query)
    )
  })

  const addItem = () => {
    setNewItems((prev) => [
      ...prev,
      {
        id: `poi-${Date.now()}`,
        productId: "",
        productName: "",
        quantity: 1,
        unit: "",
        unitPrice: 0,
        vatRate: 5,
        vatAmount: 0,
        total: 0,
      },
    ])
  }

  const updateItem = (index: number, field: keyof PurchaseOrderItem, value: string | number) => {
    setNewItems((prev) => {
      const updated = [...prev]
      const item = { ...updated[index], [field]: value }

      if (field === "productId") {
        const product = products.find((p) => p.id === value)
        if (product) {
          item.productName = product.name
          item.unit = product.baseUnit
          item.unitPrice = product.basePrice
          item.vatRate = product.vatRate
        }
      }

      const subtotal = item.quantity * item.unitPrice
      item.vatAmount = Number((subtotal * (item.vatRate / 100)).toFixed(2))
      item.total = Number(subtotal.toFixed(2))

      updated[index] = item
      return updated
    })
  }

  const removeItem = (index: number) => {
    setNewItems((prev) => prev.filter((_, i) => i !== index))
  }

  const calculateTotals = () => {
    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0)
    const totalVat = newItems.reduce((sum, item) => sum + item.vatAmount, 0)
    return { subtotal, totalVat, grandTotal: subtotal + totalVat }
  }

  const handleCreate = async () => {
    const totals = calculateTotals()
    const supplier = suppliers.find((s) => s.id === newSupplierId)
    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `LPO-${new Date().getFullYear()}-${String(poList.length + 1).padStart(3, "0")}`,
      supplierId: newSupplierId,
      supplierName: supplier?.name || "",
      date: new Date().toISOString().split("T")[0],
      expectedDelivery: newExpectedDelivery,
      items: newItems,
      ...totals,
      status: "draft",
      notes: newNotes,
    }

    try {
      const res = await fetch("/api/purchase-orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newPO),
      })

      const saved = await res.json()

      setPoList((prev) => [saved, ...prev])
      setDialogOpen(false)

      // reset form
      resetForm()
      await fetchPurchaseOrders();
    } catch (err) {
      console.error("Create error", err)
    }
  }

  const resetForm = () => {
    setNewSupplierId("")
    setNewItems([])
    setNewNotes("")
    setNewExpectedDelivery("")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Local Purchase Orders</h2>
          <p className="text-sm text-muted-foreground">Manage supplier purchase orders with VAT</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" /> New Purchase Order
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search purchase orders..."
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
                <TableHead>PO Number</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Expected</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                <TableHead className="text-right">VAT (5%)</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-20">Actions</TableHead>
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
                filtered.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-medium">{po.poNumber}</TableCell>
                    <TableCell>{po.supplierName}</TableCell>
                    <TableCell>{new Date(po.date).toLocaleDateString("en-GB")}</TableCell>
                    <TableCell>{new Date(po.expectedDelivery).toLocaleDateString("en-GB")}</TableCell>
                    <TableCell className="text-right">{formatCurrency(po.subtotal)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(po.totalVat)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatCurrency(po.grandTotal)}</TableCell>
                    <TableCell><StatusBadge status={po.status} /></TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() => { setSelectedPO(po); setViewDialogOpen(true) }}
                      >
                        <Eye className="size-3.5" />
                        <span className="sr-only">View</span>
                      </Button>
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Local Purchase Order</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>Supplier</Label>
                <Select value={newSupplierId} onValueChange={setNewSupplierId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Expected Delivery</Label>
                <Input type="date" value={newExpectedDelivery} onChange={(e) => setNewExpectedDelivery(e.target.value)} />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Items</Label>
              <Button variant="outline" size="sm" onClick={addItem}>
                <Plus className="mr-1 size-3.5" /> Add Item
              </Button>
            </div>

            {newItems.map((item, index) => (
              <Card key={item.id} className="border-dashed">
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <Label className="text-xs">Product</Label>
                      <Select value={item.productId} onValueChange={(v: any) => updateItem(index, "productId", v)}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((p) => (
                            <SelectItem key={p.id} value={p.id}>{p.name} ({p.baseUnit})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs">Qty ({item.unit || "Unit"})</Label>
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs">Unit Price (AED)</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) => updateItem(index, "unitPrice", Number(e.target.value))}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 shrink-0 text-destructive hover:text-destructive"
                          onClick={() => removeItem(index)}
                        >
                          <Trash2 className="size-3.5" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-right text-xs text-muted-foreground">
                    Total: {formatCurrency(item.total)} + VAT: {formatCurrency(item.vatAmount)}
                  </div>
                </CardContent>
              </Card>
            ))}

            {newItems.length > 0 && (
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex flex-col items-end gap-1 text-sm">
                    <div className="flex gap-8">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span className="font-medium">{formatCurrency(calculateTotals().subtotal)}</span>
                    </div>
                    <div className="flex gap-8">
                      <span className="text-muted-foreground">VAT (5%):</span>
                      <span className="font-medium">{formatCurrency(calculateTotals().totalVat)}</span>
                    </div>
                    <div className="flex gap-8 border-t pt-2 font-bold">
                      <span>Grand Total:</span>
                      <span className="text-primary">{formatCurrency(calculateTotals().grandTotal)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col gap-1.5">
              <Label>Notes</Label>
              <Textarea value={newNotes} onChange={(e) => setNewNotes(e.target.value)} placeholder="Notes..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newSupplierId || newItems.length === 0}>Create LPO</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{selectedPO?.poNumber}</DialogTitle>
          </DialogHeader>
          {selectedPO && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Supplier:</span>
                  <p className="font-medium">{selectedPO.supplierName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Date:</span>
                  <p className="font-medium">{new Date(selectedPO.date).toLocaleDateString("en-GB")}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Expected Delivery:</span>
                  <p className="font-medium">{new Date(selectedPO.expectedDelivery).toLocaleDateString("en-GB")}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <div className="mt-0.5"><StatusBadge status={selectedPO.status} /></div>
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedPO.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.productName}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex flex-col items-end gap-1 border-t pt-2 text-sm">
                <div className="flex gap-8">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span>{formatCurrency(selectedPO.subtotal)}</span>
                </div>
                <div className="flex gap-8">
                  <span className="text-muted-foreground">VAT (5%):</span>
                  <span>{formatCurrency(selectedPO.totalVat)}</span>
                </div>
                <div className="flex gap-8 font-bold">
                  <span>Grand Total:</span>
                  <span className="text-primary">{formatCurrency(selectedPO.grandTotal)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
