export interface Company {
  id: string
  name: string
  trn: string // Tax Registration Number (UAE)
  address: string
  city: string
  country: string
  phone: string
  email: string
  logo?: string
}

export interface Customer {
  id: string
  name: string
  trn: string
  address: string
  city: string
  country: string
  phone: string
  email: string
  contactPerson: string
  type: "local" | "foreigner"
  priceAdjustment: number // percentage markup/discount for foreigners
}

export interface Supplier {
  id: string
  name: string
  trn: string
  address: string
  city: string
  country: string
  phone: string
  email: string
  contactPerson: string
}

export interface UnitConversion {
  fromUnit: string
  toUnit: string
  factor: number // 1 KG = 50 PCS means factor = 50
}

export interface Product {
  id: string
  name: string
  sku: string
  description: string
  category: string
  baseUnit: string // e.g., KG
  basePrice: number // price per base unit
  sellingPrice: number
  foreignerPrice: number
  vatRate: number // 5% for UAE
  stockQuantity: number
  reorderLevel: number
  unitConversions: UnitConversion[]
}

export interface InvoiceItem {
  id: string
  productId: string
  productName: string
  description: string
  quantity: number
  unit: string
  unitPrice: number
  baseUnit: string
  conversionFactor: number
  discount: number
  vatRate: number
  vatAmount: number
  total: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  type: "invoice" | "proforma" | "delivery-note"
  customerId: string
  customerName: string
  date: string
  dueDate: string
  items: InvoiceItem[]
  subtotal: number
  totalVat: number
  totalDiscount: number
  grandTotal: number
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled"
  notes: string
  currency: string
}

export interface PurchaseOrder {
  id: string
  poNumber: string
  supplierId: string
  supplierName: string
  date: string
  expectedDelivery: string
  items: PurchaseOrderItem[]
  subtotal: number
  totalVat: number
  grandTotal: number
  status: "draft" | "sent" | "received" | "partial" | "cancelled"
  notes: string
}

export interface PurchaseOrderItem {
  id: string
  productId: string
  productName: string
  quantity: number
  unit: string
  unitPrice: number
  vatRate: number
  vatAmount: number
  total: number
}

export interface InventoryItem {
  id: string
  productId: string
  productName: string
  sku: string
  category: string
  stockQuantity: number
  baseUnit: string
  reorderLevel: number
  lastRestocked: string
  location: string
}

export interface BankTransaction {
  id: string
  date: string
  description: string
  reference: string
  type: "credit" | "debit"
  amount: number
  balance: number
  category: string
}

export interface Quotation {
  id: string
  quotationNumber: string
  customerId: string
  customerName: string
  date: string
  validUntil: string
  items: InvoiceItem[]
  subtotal: number
  totalVat: number
  grandTotal: number
  status: "draft" | "sent" | "accepted" | "rejected" | "expired"
  notes: string
  terms: string
}
