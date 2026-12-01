import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AgriMartProvider } from './contexts/AgriMartContext';
import { ToastProvider } from './components/ui/ToastProvider';

// Storefront Layout & Pages
import { StoreLayout } from './components/store/StoreLayout';
import { HomePage } from './pages/store/HomePage';
import { ShopPage } from './pages/store/ShopPage';
import { ProductDetailsPage } from './pages/store/ProductDetailsPage';
import { CartPage } from './pages/store/CartPage';
import { CheckoutPage } from './pages/store/CheckoutPage';
import { CropPurchasePage } from './pages/store/CropPurchasePage';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
} from './pages/store/AuthPages';
import { CustomerDashboardPage } from './pages/store/CustomerDashboardPage';
import { AboutPage } from './pages/store/AboutPage';
import { ContactPage } from './pages/store/ContactPage';

// Admin Layout & Pages
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminProductFormPage } from './pages/admin/AdminProductFormPage';
import {
  AdminCategoriesPage,
  AdminBrandsPage,
} from './pages/admin/AdminCategoriesBrandsPages';
import { AdminCropPurchasingPage } from './pages/admin/AdminCropPurchasingPage';
import { AdminCropInventoryPage } from './pages/admin/AdminCropInventoryPage';
import { AdminCropSellingPage } from './pages/admin/AdminCropSellingPage';
import { AdminPosPage } from './pages/admin/AdminPosPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import {
  AdminCustomersPage,
  AdminFarmersPage,
} from './pages/admin/AdminCustomersFarmersPage';
import { AdminFinancePage } from './pages/admin/AdminFinancePage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import {
  AdminStaffPage,
  AdminSettingsPage,
} from './pages/admin/AdminStaffSettingsPages';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <AgriMartProvider>
      <BrowserRouter>
        <ScrollToTop />
        <ToastProvider />
        <Routes>
          {/* User Storefront Routes */}
          <Route element={<StoreLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/crop-purchase" element={<CropPurchasePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/account" element={<CustomerDashboardPage />} />
          </Route>

          {/* Admin Dashboard & POS Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/new" element={<AdminProductFormPage />} />
            <Route path="products/edit/:id" element={<AdminProductFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="crop-purchasing" element={<AdminCropPurchasingPage />} />
            <Route
              path="crop-purchasing/new"
              element={<AdminCropPurchasingPage defaultNewOpen />}
            />
            <Route path="crop-inventory" element={<AdminCropInventoryPage />} />
            <Route path="crop-selling" element={<AdminCropSellingPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="farmers" element={<AdminFarmersPage />} />
            <Route path="pos" element={<AdminPosPage />} />
            <Route path="finance" element={<AdminFinancePage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="staff" element={<AdminStaffPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AgriMartProvider>
  );
}
