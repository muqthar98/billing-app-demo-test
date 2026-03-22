"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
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
import { Search, Package, AlertTriangle, ArrowUpDown } from "lucide-react"

export function InventoryPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")

  const [stockDialogOpen, setStockDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const [adjustQty, setAdjustQty] = useState(0)

  // 🚀 Fetch API
  const fetchProducts = async () => {
    try {
      setLoading(true)

      let query = `?search=${search}`

      if (categoryFilter !== "all") {
        query += `&category=${categoryFilter}`
      }

      const res = await fetch(`/api/products${query}`)
      const data = await res.json()

      setProducts(data.content || [])
    } catch (err) {
      console.error("Error fetching products", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [search, categoryFilter])

  // 📊 Derived Data
  const categories = [...new Set(products.map((p) => p.category))]
  const lowStockItems = products.filter((p) => p.stockQuantity <= p.reorderLevel)
  const totalItems = products.length
  const totalStockValue = products.reduce(
    (sum, p) => sum + p.stockQuantity * p.basePrice,
    0
  )

  const openStockAdjust = (product: any) => {
    setSelectedProduct(product)
    setAdjustQty(0)
    setStockDialogOpen(true)
  }

  const updateStock = async () => {
    if (!selectedProduct) return

    const newStock = selectedProduct.stockQuantity + adjustQty

    try {
      await fetch(`/api/products/${selectedProduct.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          stockQuantity: newStock
        })
      })

      setStockDialogOpen(false)
      fetchProducts()
    } catch (err) {
      console.error("Stock update failed", err)
    }
  }

  const getStockLevel = (qty: number, reorder: number) => {
    const ratio = qty / reorder
    if (ratio <= 1) return { label: "Critical", color: "destructive" as const, percent: Math.min((qty / (reorder * 3)) * 100, 100) }
    if (ratio <= 2) return { label: "Low", color: "secondary" as const, percent: Math.min((qty / (reorder * 3)) * 100, 100) }
    return { label: "Good", color: "default" as const, percent: Math.min((qty / (reorder * 3)) * 100, 100) }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold">Inventory Management</h2>
        <p className="text-sm text-muted-foreground">
          Track stock levels with reorder alerts
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <Package className="size-6" />
            <div>
              <p className="text-sm">Total Products</p>
              <p className="text-2xl font-bold">{totalItems}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <AlertTriangle className="size-6" />
            <div>
              <p className="text-sm">Low Stock</p>
              <p className="text-2xl font-bold">{lowStockItems.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <ArrowUpDown className="size-6" />
            <div>
              <p className="text-sm">Stock Value</p>
              <p className="text-2xl font-bold">
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                }).format(totalStockValue)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2" />
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            {categories.map((cat) => (
              <Button
                key={cat}
                variant={categoryFilter === cat ? "default" : "outline"}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {products.map((product) => {
                  const stockInfo = getStockLevel(
                    product.stockQuantity,
                    product.reorderLevel
                  )

                  return (
                    <TableRow key={product.id}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell>{product.stockQuantity}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>{product.basePrice}</TableCell>

                      <TableCell>
                        <Button
                          size="sm"
                          onClick={() => openStockAdjust(product)}
                        >
                          Adjust
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={stockDialogOpen} onOpenChange={setStockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Adjust Stock: {selectedProduct?.name}
            </DialogTitle>
          </DialogHeader>

          {selectedProduct && (
            <div className="flex flex-col gap-4">
              <p>
                Current: {selectedProduct.stockQuantity}
              </p>

              <Label>Adjust Quantity</Label>
              <Input
                type="number"
                value={adjustQty}
                onChange={(e) => setAdjustQty(Number(e.target.value))}
              />

              <p>
                New: {selectedProduct.stockQuantity + adjustQty}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setStockDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={updateStock}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}