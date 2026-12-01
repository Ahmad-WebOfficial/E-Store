export type ProductCategory = 'Seeds' | 'Fertilizers' | 'Sprays';

export type ProductStatus = 'Active' | 'Draft' | 'Out of Stock';

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  urduName?: string;
  sku: string;
  category: ProductCategory;
  brand: string;
  description: string;
  purchasePrice: number;
  sellingPrice: number;
  originalPrice?: number;
  wholesalePrice: number;
  stockQuantity: number;
  unit: string;
  packagingSize: string;
  batchNumber: string;
  expiryDate: string;
  usageInstructions: string;
  images: string[];
  rating: number;
  reviewCount: number;
  badge?: 'Sale' | 'Hot' | 'New';
  status: ProductStatus;
  soldCount: number;
  specifications: Record<string, string>;
}

export interface Brand {
  id: string;
  name: string;
  country: string;
  categories: ProductCategory[];
  productCount: number;
  status: 'Active' | 'Inactive';
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  paymentMethod: 'Cash on Delivery' | 'Cash (POS)' | 'Card (POS)' | 'Bank Transfer';
  paymentStatus: 'Paid' | 'Unpaid';
  status: OrderStatus;
  source: 'Online' | 'POS';
  createdAt: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  balanceDue: number;
  joinedAt: string;
}

export interface Farmer {
  id: string;
  name: string;
  phone: string;
  cnic?: string;
  district: string;
  village: string;
  cropsSupplied: string[];
  totalSuppliedMaund: number;
  totalEarned: number;
  pendingPayment: number;
  joinedAt: string;
}

export type WeightUnit = 'Maund' | 'Kg' | 'Ton';
export type CropQuality = 'Grade A' | 'Grade B' | 'Standard';
export type RequestStatus = 'Pending Review' | 'Approved' | 'Purchased' | 'Rejected';

export interface CropPurchaseRequest {
  id: string;
  farmerName: string;
  phone: string;
  cnic?: string;
  cropType: string;
  quantity: number;
  unit: WeightUnit;
  expectedPricePerUnit: number;
  district: string;
  village: string;
  quality: CropQuality;
  moisturePercentage?: number;
  images: string[];
  notes?: string;
  status: RequestStatus;
  submittedAt: string;
}

export interface CropPurchaseRecord {
  id: string;
  invoiceNumber: string;
  farmerId?: string;
  farmerName: string;
  phone: string;
  cropType: string;
  quantity: number;
  unit: WeightUnit;
  quantityInKg: number;
  ratePerUnit: number;
  cropCost: number;
  transportCost: number;
  otherExpenses: number;
  totalAmount: number;
  quality: CropQuality;
  moisturePercentage: number;
  paymentStatus: 'Paid' | 'Partial' | 'Pending';
  paidAmount: number;
  warehouse: string;
  date: string;
  notes?: string;
}

export interface CropInventoryItem {
  id: string;
  cropName: string;
  quantityKg: number;
  avgPurchaseRatePerKg: number;
  warehouse: string;
  lastUpdated: string;
  movements: {
    id: string;
    date: string;
    type: 'Purchase' | 'Sale' | 'Adjustment';
    quantityKg: number;
    reference: string;
    note: string;
  }[];
}

export interface CropSaleRecord {
  id: string;
  invoiceNumber: string;
  buyerName: string;
  buyerPhone: string;
  buyerCompany?: string;
  cropName: string;
  quantityKg: number;
  saleRatePerKg: number;
  grossAmount: number;
  transportExpenses: number;
  otherExpenses: number;
  netProfit: number;
  paymentStatus: 'Paid' | 'Partial' | 'Pending';
  date: string;
  notes?: string;
}

export interface FinancialTransaction {
  id: string;
  date: string;
  type: 'Income' | 'Expense' | 'Farmer Payment' | 'Customer Payment' | 'Supplier Payment';
  account: 'Cash Book' | 'Bank Account';
  category: string;
  description: string;
  reference: string;
  amount: number;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Super Admin' | 'Store Manager' | 'POS Cashier' | 'Crop Procurement Officer' | 'Accountant';
  permissions: string[];
  status: 'Active' | 'Inactive';
  joinedAt: string;
}

export interface StoreSettings {
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  currency: 'PKR';
  taxRatePercent: number;
  shippingFee: number;
  freeShippingThreshold: number;
  notifyNewOrders: boolean;
  notifyLowStock: boolean;
  notifyCropRequests: boolean;
}

export interface HeldPosSale {
  id: string;
  label: string;
  createdAt: string;
  items: { productId: string; quantity: number }[];
  discount: number;
  customerName: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  role: 'customer' | 'admin';
  addresses: {
    id: string;
    label: string;
    city: string;
    address: string;
    phone: string;
    isDefault: boolean;
  }[];
}
