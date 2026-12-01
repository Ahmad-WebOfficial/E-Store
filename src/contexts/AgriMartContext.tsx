import React, { createContext, useContext, useState, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Product,
  Brand,
  CartItem,
  Order,
  OrderStatus,
  Customer,
  Farmer,
  CropPurchaseRequest,
  CropPurchaseRecord,
  CropInventoryItem,
  CropSaleRecord,
  FinancialTransaction,
  StaffMember,
  StoreSettings,
  HeldPosSale,
  UserSession,
  RequestStatus,
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_BRANDS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_FARMERS,
  INITIAL_CROP_REQUESTS,
  INITIAL_CROP_PURCHASES,
  INITIAL_CROP_INVENTORY,
  INITIAL_CROP_SALES,
  INITIAL_TRANSACTIONS,
  INITIAL_STAFF,
  INITIAL_SETTINGS,
  DEFAULT_USER_SESSION,
} from '../data/mockData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { convertToKg, generateId } from '../lib/utils';

interface AgriMartContextValue {
  products: Product[];
  brands: Brand[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  customers: Customer[];
  farmers: Farmer[];
  cropRequests: CropPurchaseRequest[];
  cropPurchases: CropPurchaseRecord[];
  cropInventory: CropInventoryItem[];
  cropSales: CropSaleRecord[];
  transactions: FinancialTransaction[];
  staff: StaffMember[];
  settings: StoreSettings;
  user: UserSession | null;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  heldPosSales: HeldPosSale[];

  // Cart & Wishlist
  addToCart: (productId: string, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  cartCount: number;
  cartSubtotal: number;
  shippingCharge: number;
  cartGrandTotal: number;

  // Storefront Orders & Auth
  placeOnlineOrder: (payload: {
    customerName: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    notes?: string;
  }) => Order;
  loginUser: (email: string, name?: string) => void;
  registerUser: (data: { name: string; email: string; phone: string; city: string; address: string }) => void;
  logoutUser: () => void;
  updateUserProfile: (data: Partial<UserSession>) => void;

  // Crop Requests (Farmer Form)
  submitCropRequest: (req: Omit<CropPurchaseRequest, 'id' | 'status' | 'submittedAt'>) => CropPurchaseRequest;
  updateCropRequestStatus: (id: string, status: RequestStatus) => void;

  // Admin Product & Brand CRUD
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'soldCount'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addBrand: (brand: Omit<Brand, 'id' | 'productCount'>) => void;
  deleteBrand: (id: string) => void;

  // Admin Orders
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Admin Crop Purchasing, Inventory & Selling
  recordCropPurchase: (purchase: Omit<CropPurchaseRecord, 'id' | 'invoiceNumber' | 'quantityInKg' | 'cropCost' | 'totalAmount'>) => CropPurchaseRecord;
  adjustCropInventory: (cropId: string, deltaKg: number, note: string) => void;
  recordCropSale: (sale: Omit<CropSaleRecord, 'id' | 'invoiceNumber' | 'grossAmount' | 'netProfit'>) => CropSaleRecord | null;
  recordFarmerPayment: (farmerId: string, amount: number, account: 'Cash Book' | 'Bank Account') => void;

  // Admin POS
  completePosSale: (payload: {
    items: { productId: string; quantity: number }[];
    discount: number;
    paymentMethod: 'Cash (POS)' | 'Card (POS)';
    customerName: string;
  }) => Order;
  holdPosSale: (sale: Omit<HeldPosSale, 'id' | 'createdAt'>) => void;
  resumePosSale: (id: string) => HeldPosSale | undefined;
  deleteHeldPosSale: (id: string) => void;

  // Admin Finance, Staff & Settings
  addTransaction: (txn: Omit<FinancialTransaction, 'id'>) => void;
  addStaffMember: (member: Omit<StaffMember, 'id' | 'joinedAt'>) => void;
  updateStaffMember: (id: string, updates: Partial<StaffMember>) => void;
  deleteStaffMember: (id: string) => void;
  updateSettings: (updates: Partial<StoreSettings>) => void;
  resetDemoData: () => void;
}

const AgriMartContext = createContext<AgriMartContextValue | undefined>(undefined);

export const AgriMartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useLocalStorage<Product[]>('agrimart_products_v1', INITIAL_PRODUCTS);
  const [brands, setBrands] = useLocalStorage<Brand[]>('agrimart_brands_v1', INITIAL_BRANDS);
  const [cart, setCart] = useLocalStorage<CartItem[]>('agrimart_cart_v1', []);
  const [wishlist, setWishlist] = useLocalStorage<string[]>('agrimart_wishlist_v1', ['PRD-101', 'PRD-103']);
  const [orders, setOrders] = useLocalStorage<Order[]>('agrimart_orders_v1', INITIAL_ORDERS);
  const [customers, setCustomers] = useLocalStorage<Customer[]>('agrimart_customers_v1', INITIAL_CUSTOMERS);
  const [farmers, setFarmers] = useLocalStorage<Farmer[]>('agrimart_farmers_v1', INITIAL_FARMERS);
  const [cropRequests, setCropRequests] = useLocalStorage<CropPurchaseRequest[]>(
    'agrimart_crop_requests_v1',
    INITIAL_CROP_REQUESTS
  );
  const [cropPurchases, setCropPurchases] = useLocalStorage<CropPurchaseRecord[]>(
    'agrimart_crop_purchases_v1',
    INITIAL_CROP_PURCHASES
  );
  const [cropInventory, setCropInventory] = useLocalStorage<CropInventoryItem[]>(
    'agrimart_crop_inventory_v1',
    INITIAL_CROP_INVENTORY
  );
  const [cropSales, setCropSales] = useLocalStorage<CropSaleRecord[]>('agrimart_crop_sales_v1', INITIAL_CROP_SALES);
  const [transactions, setTransactions] = useLocalStorage<FinancialTransaction[]>(
    'agrimart_transactions_v1',
    INITIAL_TRANSACTIONS
  );
  const [staff, setStaff] = useLocalStorage<StaffMember[]>('agrimart_staff_v1', INITIAL_STAFF);
  const [settings, setSettings] = useLocalStorage<StoreSettings>('agrimart_settings_v1', INITIAL_SETTINGS);
  const [user, setUser] = useLocalStorage<UserSession | null>('agrimart_user_v1', DEFAULT_USER_SESSION);
  const [heldPosSales, setHeldPosSales] = useLocalStorage<HeldPosSale[]>('agrimart_held_pos_v1', []);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const addToCart = (productId: string, quantity = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    if (product.stockQuantity <= 0) {
      toast.error(`${product.name} is currently out of stock.`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, product.stockQuantity);
        return prev.map((item) => (item.productId === productId ? { ...item, quantity: nextQty } : item));
      }
      return [...prev, { productId, quantity: Math.min(quantity, product.stockQuantity) }];
    });
    toast.success(`Added ${product.name} to cart`);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    toast.info('Item removed from cart');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const product = products.find((p) => p.id === productId);
    const maxQty = product ? product.stockQuantity : quantity;
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity: Math.min(quantity, maxQty) } : item))
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        toast.info(`Removed ${product?.name ?? 'item'} from wishlist`);
        return prev.filter((id) => id !== productId);
      }
      toast.success(`Saved ${product?.name ?? 'item'} to wishlist`);
      return [...prev, productId];
    });
  };

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product ? product.sellingPrice * item.quantity : 0);
    }, 0);
  }, [cart, products]);

  const shippingCharge = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  }, [cartSubtotal, settings.freeShippingThreshold, settings.shippingFee]);

  const cartGrandTotal = cartSubtotal + shippingCharge;

  const placeOnlineOrder = (payload: {
    customerName: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    notes?: string;
  }): Order => {
    const items = cart
      .map((c) => {
        const p = products.find((pr) => pr.id === c.productId);
        if (!p) return null;
        return {
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          unitPrice: p.sellingPrice,
          quantity: c.quantity,
          subtotal: p.sellingPrice * c.quantity,
          image: p.images[0] || '',
        };
      })
      .filter(Boolean) as Order['items'];

    const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
    const shipping = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
    const total = subtotal + shipping;
    const numericSuffix = 1025 + orders.length;
    const orderId = `ORD-${numericSuffix}`;

    const newOrder: Order = {
      id: orderId,
      orderNumber: `#${orderId}`,
      customerId: user?.id || 'CUST-GUEST',
      customerName: payload.customerName,
      phone: payload.phone,
      email: payload.email,
      city: payload.city,
      address: payload.address,
      items,
      subtotal,
      shippingCost: shipping,
      discount: 0,
      total,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'Unpaid',
      status: 'Pending',
      source: 'Online',
      createdAt: new Date().toISOString(),
      notes: payload.notes,
    };

    setOrders((prev) => [newOrder, ...prev]);
    // Update stock & sold count
    setProducts((prev) =>
      prev.map((p) => {
        const ordered = items.find((i) => i.productId === p.id);
        if (!ordered) return p;
        const nextStock = Math.max(0, p.stockQuantity - ordered.quantity);
        return {
          ...p,
          stockQuantity: nextStock,
          soldCount: p.soldCount + ordered.quantity,
          status: nextStock === 0 ? 'Out of Stock' : p.status,
        };
      })
    );

    // Upsert customer
    setCustomers((prev) => {
      const existing = prev.find((c) => c.email.toLowerCase() === payload.email.toLowerCase());
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id
            ? { ...c, totalOrders: c.totalOrders + 1, totalSpent: c.totalSpent + total }
            : c
        );
      }
      return [
        {
          id: generateId('CUST'),
          name: payload.customerName,
          phone: payload.phone,
          email: payload.email,
          city: payload.city,
          address: payload.address,
          totalOrders: 1,
          totalSpent: total,
          balanceDue: 0,
          joinedAt: new Date().toISOString().split('T')[0],
        },
        ...prev,
      ];
    });

    setCart([]);
    toast.success(`Order ${newOrder.orderNumber} placed successfully!`);
    return newOrder;
  };

  const loginUser = (email: string, name?: string) => {
    const existingCustomer = customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
    setUser({
      id: existingCustomer?.id || 'CUST-01',
      name: name || existingCustomer?.name || 'Ahmed Raza',
      email,
      phone: existingCustomer?.phone || '+92 301 4458921',
      city: existingCustomer?.city || 'Okara',
      address: existingCustomer?.address || 'Chak 14/1-L, Renala Khurd, District Okara',
      role: email.toLowerCase().includes('admin') ? 'admin' : 'customer',
      addresses: DEFAULT_USER_SESSION.addresses,
    });
    toast.success('Signed in to AgriMart');
  };

  const registerUser = (data: { name: string; email: string; phone: string; city: string; address: string }) => {
    const id = generateId('CUST');
    const newCust: Customer = {
      id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      city: data.city,
      address: data.address,
      totalOrders: 0,
      totalSpent: 0,
      balanceDue: 0,
      joinedAt: new Date().toISOString().split('T')[0],
    };
    setCustomers((prev) => [newCust, ...prev]);
    setUser({
      id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      city: data.city,
      address: data.address,
      role: 'customer',
      addresses: [
        {
          id: 'ADDR-1',
          label: 'Primary Farm Address',
          city: data.city,
          address: data.address,
          phone: data.phone,
          isDefault: true,
        },
      ],
    });
    toast.success('Welcome to AgriMart! Your account has been created.');
  };

  const logoutUser = () => {
    setUser(null);
    toast.info('You have been logged out.');
  };

  const updateUserProfile = (data: Partial<UserSession>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : prev));
    toast.success('Profile updated successfully');
  };

  const submitCropRequest = (req: Omit<CropPurchaseRequest, 'id' | 'status' | 'submittedAt'>) => {
    const newReq: CropPurchaseRequest = {
      ...req,
      id: generateId('REQ'),
      status: 'Pending Review',
      submittedAt: new Date().toISOString(),
    };
    setCropRequests((prev) => [newReq, ...prev]);
    toast.success('Crop sale request submitted! Our procurement team will contact you shortly.');
    return newReq;
  };

  const updateCropRequestStatus = (id: string, status: RequestStatus) => {
    setCropRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success(`Request ${id} marked as ${status}`);
  };

  const addProduct = (product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'soldCount'>) => {
    const newProduct: Product = {
      ...product,
      id: generateId('PRD'),
      rating: 4.8,
      reviewCount: 0,
      soldCount: 0,
    };
    setProducts((prev) => [newProduct, ...prev]);
    toast.success(`Product "${newProduct.name}" added`);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    toast.success('Product updated');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    toast.success('Product deleted');
  };

  const addBrand = (brand: Omit<Brand, 'id' | 'productCount'>) => {
    const newBrand: Brand = {
      ...brand,
      id: generateId('BRD'),
      productCount: 0,
    };
    setBrands((prev) => [newBrand, ...prev]);
    toast.success(`Brand "${newBrand.name}" added`);
  };

  const deleteBrand = (id: string) => {
    setBrands((prev) => prev.filter((b) => b.id !== id));
    toast.success('Brand removed');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              paymentStatus: status === 'Delivered' ? 'Paid' : o.paymentStatus,
            }
          : o
      )
    );
    toast.success(`Order ${orderId} updated to ${status}`);
  };

  const recordCropPurchase = (
    purchase: Omit<CropPurchaseRecord, 'id' | 'invoiceNumber' | 'quantityInKg' | 'cropCost' | 'totalAmount'>
  ): CropPurchaseRecord => {
    const quantityInKg = convertToKg(purchase.quantity, purchase.unit);
    const cropCost = purchase.quantity * purchase.ratePerUnit;
    const totalAmount = cropCost + purchase.transportCost + purchase.otherExpenses;
    const invoiceNumber = `CP-INV-${303 + cropPurchases.length}`;
    const newRecord: CropPurchaseRecord = {
      ...purchase,
      id: generateId('CP'),
      invoiceNumber,
      quantityInKg,
      cropCost,
      totalAmount,
    };

    setCropPurchases((prev) => [newRecord, ...prev]);

    // Update or create Crop Inventory
    setCropInventory((prev) => {
      const existing = prev.find((c) => c.cropName.toLowerCase() === purchase.cropType.toLowerCase());
      const ratePerKg = quantityInKg > 0 ? Math.round(cropCost / quantityInKg) : 0;
      const movement = {
        id: generateId('MOV'),
        date: purchase.date,
        type: 'Purchase' as const,
        quantityKg: quantityInKg,
        reference: invoiceNumber,
        note: `Purchased ${purchase.quantity} ${purchase.unit} from ${purchase.farmerName}`,
      };
      if (existing) {
        const totalKg = existing.quantityKg + quantityInKg;
        const weightedAvg =
          totalKg > 0
            ? Math.round(
                (existing.quantityKg * existing.avgPurchaseRatePerKg + quantityInKg * ratePerKg) / totalKg
              )
            : ratePerKg;
        return prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                quantityKg: totalKg,
                avgPurchaseRatePerKg: weightedAvg,
                warehouse: purchase.warehouse || c.warehouse,
                lastUpdated: purchase.date,
                movements: [movement, ...c.movements],
              }
            : c
        );
      }
      return [
        {
          id: generateId('CINV'),
          cropName: purchase.cropType,
          quantityKg: quantityInKg,
          avgPurchaseRatePerKg: ratePerKg,
          warehouse: purchase.warehouse || 'Renala Khurd Main Godown',
          lastUpdated: purchase.date,
          movements: [movement],
        },
        ...prev,
      ];
    });

    // Update or create Farmer ledger
    const pendingDelta = Math.max(0, cropCost - purchase.paidAmount);
    const maundEquivalent = Math.round(quantityInKg / 40);
    setFarmers((prev) => {
      const existing = prev.find(
        (f) => f.phone === purchase.phone || f.name.toLowerCase() === purchase.farmerName.toLowerCase()
      );
      if (existing) {
        return prev.map((f) =>
          f.id === existing.id
            ? {
                ...f,
                cropsSupplied: Array.from(new Set([...f.cropsSupplied, purchase.cropType])),
                totalSuppliedMaund: f.totalSuppliedMaund + maundEquivalent,
                totalEarned: f.totalEarned + cropCost,
                pendingPayment: f.pendingPayment + pendingDelta,
              }
            : f
        );
      }
      return [
        {
          id: generateId('FRM'),
          name: purchase.farmerName,
          phone: purchase.phone,
          district: 'Okara',
          village: 'Local Procurement',
          cropsSupplied: [purchase.cropType],
          totalSuppliedMaund: maundEquivalent,
          totalEarned: cropCost,
          pendingPayment: pendingDelta,
          joinedAt: purchase.date,
        },
        ...prev,
      ];
    });

    if (purchase.paidAmount > 0) {
      setTransactions((prev) => [
        {
          id: generateId('TXN'),
          date: purchase.date,
          type: 'Farmer Payment',
          account: 'Bank Account',
          category: 'Crop Procurement',
          description: `Crop purchase payment to ${purchase.farmerName} (${purchase.cropType})`,
          reference: invoiceNumber,
          amount: purchase.paidAmount,
        },
        ...prev,
      ]);
    }

    toast.success(`Crop purchase ${invoiceNumber} recorded & inventory updated!`);
    return newRecord;
  };

  const adjustCropInventory = (cropId: string, deltaKg: number, note: string) => {
    setCropInventory((prev) =>
      prev.map((c) => {
        if (c.id !== cropId) return c;
        const nextQty = Math.max(0, c.quantityKg + deltaKg);
        return {
          ...c,
          quantityKg: nextQty,
          lastUpdated: new Date().toISOString().split('T')[0],
          movements: [
            {
              id: generateId('MOV'),
              date: new Date().toISOString().split('T')[0],
              type: 'Adjustment',
              quantityKg: deltaKg,
              reference: generateId('ADJ'),
              note,
            },
            ...c.movements,
          ],
        };
      })
    );
    toast.success('Crop inventory adjusted');
  };

  const recordCropSale = (
    sale: Omit<CropSaleRecord, 'id' | 'invoiceNumber' | 'grossAmount' | 'netProfit'>
  ): CropSaleRecord | null => {
    const stockItem = cropInventory.find((c) => c.cropName.toLowerCase() === sale.cropName.toLowerCase());
    if (!stockItem || stockItem.quantityKg < sale.quantityKg) {
      toast.error(`Insufficient ${sale.cropName} stock in inventory.`);
      return null;
    }

    const grossAmount = sale.quantityKg * sale.saleRatePerKg;
    const costBasis = sale.quantityKg * stockItem.avgPurchaseRatePerKg;
    const netProfit = grossAmount - costBasis - sale.transportExpenses - sale.otherExpenses;
    const invoiceNumber = `CS-INV-${202 + cropSales.length}`;

    const newSale: CropSaleRecord = {
      ...sale,
      id: generateId('CS'),
      invoiceNumber,
      grossAmount,
      netProfit,
    };

    setCropSales((prev) => [newSale, ...prev]);
    setCropInventory((prev) =>
      prev.map((c) =>
        c.id === stockItem.id
          ? {
              ...c,
              quantityKg: Math.max(0, c.quantityKg - sale.quantityKg),
              lastUpdated: sale.date,
              movements: [
                {
                  id: generateId('MOV'),
                  date: sale.date,
                  type: 'Sale',
                  quantityKg: -sale.quantityKg,
                  reference: invoiceNumber,
                  note: `Sold ${sale.quantityKg} Kg to ${sale.buyerName}`,
                },
                ...c.movements,
              ],
            }
          : c
      )
    );

    if (sale.paymentStatus === 'Paid') {
      setTransactions((prev) => [
        {
          id: generateId('TXN'),
          date: sale.date,
          type: 'Income',
          account: 'Bank Account',
          category: 'Crop Wholesale Sale',
          description: `Sold ${sale.quantityKg} Kg ${sale.cropName} to ${sale.buyerName}`,
          reference: invoiceNumber,
          amount: grossAmount,
        },
        ...prev,
      ]);
    }

    toast.success(`Crop sale ${invoiceNumber} recorded!`);
    return newSale;
  };

  const recordFarmerPayment = (farmerId: string, amount: number, account: 'Cash Book' | 'Bank Account') => {
    const farmer = farmers.find((f) => f.id === farmerId);
    if (!farmer) return;
    setFarmers((prev) =>
      prev.map((f) =>
        f.id === farmerId ? { ...f, pendingPayment: Math.max(0, f.pendingPayment - amount) } : f
      )
    );
    setTransactions((prev) => [
      {
        id: generateId('TXN'),
        date: new Date().toISOString().split('T')[0],
        type: 'Farmer Payment',
        account,
        category: 'Farmer Settlement',
        description: `Balance payment to ${farmer.name}`,
        reference: farmerId,
        amount,
      },
      ...prev,
    ]);
    toast.success(`Paid PKR ${amount.toLocaleString()} to ${farmer.name}`);
  };

  const completePosSale = (payload: {
    items: { productId: string; quantity: number }[];
    discount: number;
    paymentMethod: 'Cash (POS)' | 'Card (POS)';
    customerName: string;
  }): Order => {
    const orderItems = payload.items
      .map((item) => {
        const p = products.find((pr) => pr.id === item.productId);
        if (!p) return null;
        return {
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          unitPrice: p.sellingPrice,
          quantity: item.quantity,
          subtotal: p.sellingPrice * item.quantity,
          image: p.images[0] || '',
        };
      })
      .filter(Boolean) as Order['items'];

    const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
    const taxAmount = Math.round(((subtotal - payload.discount) * settings.taxRatePercent) / 100);
    const total = Math.max(0, subtotal - payload.discount + taxAmount);
    const orderId = `POS-${1025 + orders.length}`;

    const newOrder: Order = {
      id: orderId,
      orderNumber: `#${orderId}`,
      customerId: 'WALK-IN',
      customerName: payload.customerName || 'Walk-in Customer',
      phone: 'Counter Sale',
      email: 'pos@agrimart.pk',
      city: 'Renala Khurd',
      address: 'AgriMart Retail Counter',
      items: orderItems,
      subtotal,
      shippingCost: 0,
      discount: payload.discount,
      total,
      paymentMethod: payload.paymentMethod,
      paymentStatus: 'Paid',
      status: 'Delivered',
      source: 'POS',
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const sold = orderItems.find((i) => i.productId === p.id);
        if (!sold) return p;
        const nextStock = Math.max(0, p.stockQuantity - sold.quantity);
        return {
          ...p,
          stockQuantity: nextStock,
          soldCount: p.soldCount + sold.quantity,
          status: nextStock === 0 ? 'Out of Stock' : p.status,
        };
      })
    );
    setTransactions((prev) => [
      {
        id: generateId('TXN'),
        date: new Date().toISOString().split('T')[0],
        type: 'Income',
        account: payload.paymentMethod === 'Cash (POS)' ? 'Cash Book' : 'Bank Account',
        category: 'POS Counter Sales',
        description: `POS Sale ${newOrder.orderNumber} (${newOrder.customerName})`,
        reference: newOrder.orderNumber,
        amount: total,
      },
      ...prev,
    ]);
    toast.success(`POS Sale ${newOrder.orderNumber} completed!`);
    return newOrder;
  };

  const holdPosSale = (sale: Omit<HeldPosSale, 'id' | 'createdAt'>) => {
    const held: HeldPosSale = {
      ...sale,
      id: generateId('HOLD'),
      createdAt: new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }),
    };
    setHeldPosSales((prev) => [held, ...prev]);
    toast.info(`Sale "${held.label}" placed on hold`);
  };

  const resumePosSale = (id: string) => {
    const found = heldPosSales.find((h) => h.id === id);
    if (found) {
      setHeldPosSales((prev) => prev.filter((h) => h.id !== id));
      toast.success(`Resumed held sale "${found.label}"`);
    }
    return found;
  };

  const deleteHeldPosSale = (id: string) => {
    setHeldPosSales((prev) => prev.filter((h) => h.id !== id));
  };

  const addTransaction = (txn: Omit<FinancialTransaction, 'id'>) => {
    setTransactions((prev) => [{ ...txn, id: generateId('TXN') }, ...prev]);
    toast.success('Transaction recorded');
  };

  const addStaffMember = (member: Omit<StaffMember, 'id' | 'joinedAt'>) => {
    setStaff((prev) => [
      { ...member, id: generateId('STF'), joinedAt: new Date().toISOString().split('T')[0] },
      ...prev,
    ]);
    toast.success(`Staff member "${member.name}" added`);
  };

  const updateStaffMember = (id: string, updates: Partial<StaffMember>) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    toast.success('Staff record updated');
  };

  const deleteStaffMember = (id: string) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
    toast.success('Staff member removed');
  };

  const updateSettings = (updates: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    toast.success('Settings saved');
  };

  const resetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setBrands(INITIAL_BRANDS);
    setOrders(INITIAL_ORDERS);
    setCustomers(INITIAL_CUSTOMERS);
    setFarmers(INITIAL_FARMERS);
    setCropRequests(INITIAL_CROP_REQUESTS);
    setCropPurchases(INITIAL_CROP_PURCHASES);
    setCropInventory(INITIAL_CROP_INVENTORY);
    setCropSales(INITIAL_CROP_SALES);
    setTransactions(INITIAL_TRANSACTIONS);
    setStaff(INITIAL_STAFF);
    setSettings(INITIAL_SETTINGS);
    toast.success('Demo data restored to defaults');
  };

  return (
    <AgriMartContext.Provider
      value={{
        products,
        brands,
        cart,
        wishlist,
        orders,
        customers,
        farmers,
        cropRequests,
        cropPurchases,
        cropInventory,
        cropSales,
        transactions,
        staff,
        settings,
        user,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        heldPosSales,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        cartCount,
        cartSubtotal,
        shippingCharge,
        cartGrandTotal,
        placeOnlineOrder,
        loginUser,
        registerUser,
        logoutUser,
        updateUserProfile,
        submitCropRequest,
        updateCropRequestStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        addBrand,
        deleteBrand,
        updateOrderStatus,
        recordCropPurchase,
        adjustCropInventory,
        recordCropSale,
        recordFarmerPayment,
        completePosSale,
        holdPosSale,
        resumePosSale,
        deleteHeldPosSale,
        addTransaction,
        addStaffMember,
        updateStaffMember,
        deleteStaffMember,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AgriMartContext.Provider>
  );
};

export function useAgriMart() {
  const ctx = useContext(AgriMartContext);
  if (!ctx) {
    throw new Error('useAgriMart must be used within AgriMartProvider');
  }
  return ctx;
}
