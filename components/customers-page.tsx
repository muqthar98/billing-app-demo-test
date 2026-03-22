"use client"

import { useEffect, useState } from "react"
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
import { Plus, Search, Pencil, Trash2, UserCircle } from "lucide-react"
import { customers as initialCustomers } from "@/lib/data"
import type { Customer } from "@/lib/types"

const emptyCustomer: Customer = {
  id: "",
  name: "",
  trn: "",
  address: "",
  city: "",
  country: "UAE",
  phone: "",
  email: "",
  contactPerson: "",
  type: "local",
  priceAdjustment: 0,
}

export function CustomersPage() {
  const [customerList, setCustomerList] = useState(initialCustomers)
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer>(emptyCustomer)
  const [isNew, setIsNew] = useState(false)

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/customers")
      const data = await res.json()
      setCustomerList(data.content)
      console.log("customer:", customerList)
    } catch (err) {
      console.error("Fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers();
  }, [])

  const filtered = customerList.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.contactPerson.toLowerCase().includes(search.toLowerCase())
  )

  const openNew = () => {
    setEditingCustomer({ ...emptyCustomer, id: `cust-${Date.now()}` })
    setIsNew(true)
    setDialogOpen(true)
  }

  const openEdit = (customer: Customer) => {
    setEditingCustomer({ ...customer })
    setIsNew(false)
    setDialogOpen(true)
  }

  const handleSave = async () => {
    try {
      if (isNew) {
        const res = await fetch("/api/customers", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editingCustomer),
        })

        if (!res.ok) throw new Error("Failed to add customer")

      } else {
        const res = await fetch(`/api/customers/${editingCustomer.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editingCustomer),
        })

        if (!res.ok) throw new Error("Failed to update customer")
      }

      // 🔥 refresh list from backend
      await fetchCustomers()
      setDialogOpen(false)

    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: "DELETE",
      })

      if (!res.ok) throw new Error("Delete failed")

      // refresh
      await fetchCustomers()

    } catch (err) {
      console.error(err)
    }
  }

  const updateField = (field: keyof Customer, value: string | number) => {
    setEditingCustomer((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Customers</h2>
          <p className="text-sm text-muted-foreground">
            Manage customer profiles with local/foreigner pricing
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 size-4" /> Add Customer
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>TRN</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price Adj.</TableHead>
                <TableHead>City</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-full bg-primary/10">
                        <UserCircle className="size-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{customer.name}</p>
                        <p className="text-xs text-muted-foreground">{customer.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{customer.trn}</TableCell>
                  <TableCell>{customer.contactPerson}</TableCell>
                  <TableCell>
                    <Badge variant={customer.type === "local" ? "default" : "secondary"} className="capitalize">
                      {customer.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {customer.priceAdjustment > 0 ? (
                      <span className="text-sm font-medium text-warning">+{customer.priceAdjustment}%</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Standard</span>
                    )}
                  </TableCell>
                  <TableCell>{customer.city}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(customer)}>
                        <Pencil className="size-3.5" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(customer.id)}
                      >
                        <Trash2 className="size-3.5" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isNew ? "Add New Customer" : "Edit Customer"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label>Company Name</Label>
              <Input value={editingCustomer.name} onChange={(e) => updateField("name", e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>TRN</Label>
              <Input value={editingCustomer.trn} onChange={(e) => updateField("trn", e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Contact Person</Label>
              <Input value={editingCustomer.contactPerson} onChange={(e) => updateField("contactPerson", e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Email</Label>
              <Input type="email" value={editingCustomer.email} onChange={(e) => updateField("email", e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Phone</Label>
              <Input value={editingCustomer.phone} onChange={(e) => updateField("phone", e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label>Address</Label>
              <Input value={editingCustomer.address} onChange={(e) => updateField("address", e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>City</Label>
              <Input value={editingCustomer.city} onChange={(e) => updateField("city", e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Country</Label>
              <Input value={editingCustomer.country} onChange={(e) => updateField("country", e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Customer Type</Label>
              <Select
                value={editingCustomer.type}
                onValueChange={(v) => {
                  updateField("type", v)
                  if (v === "local") updateField("priceAdjustment", 0)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="local">Local</SelectItem>
                  <SelectItem value="foreigner">Foreigner</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Price Adjustment (%)</Label>
              <Input
                type="number"
                value={editingCustomer.priceAdjustment}
                onChange={(e) => updateField("priceAdjustment", Number(e.target.value))}
                disabled={editingCustomer.type === "local"}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{isNew ? "Add Customer" : "Save Changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
