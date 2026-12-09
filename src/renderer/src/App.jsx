import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layout
import AppLayout from './components/AppLayout';

// Pages
import LoginScreen from './pages/LoginScreen';
import BillingScreen from './pages/BillingScreen';
import ProductList from './pages/ProductList';
import CustomerList from './pages/CustomerList';
import SalesReport from './pages/SalesReport';
import AdminPanel from './pages/AdminPanel';
import StoreSettings from './pages/StoreSettings';
import VendorScreen from './pages/VendorScreen';
import POScreen from './pages/POScreen';
import LabelManager from './pages/LabelManager';
import ReturnsScreen from './pages/ReturnsScreen';
import InventoryAdjust from './pages/InventoryAdjust';
import CashReconScreen from './pages/CashReconScreen';

import AnalyticsDashboard from './pages/AnalyticsDashboard';

const AuthGuard = ({ children }) => {
  // Simple check if user is logged in
  const isAuthenticated = localStorage.getItem('user') !== null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const PermissionGuard = ({ children, requiredPermission }) => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return <Navigate to="/login" replace />;
  const user = JSON.parse(userStr);
  const hasPermission = user.role === 'admin';
  return hasPermission ? children : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginScreen />} />
      <Route 
        path="/" 
        element={
          <AuthGuard>
            <AppLayout />
          </AuthGuard>
        } 
      >
        <Route index element={<AnalyticsDashboard />} />
        <Route path="billing" element={<BillingScreen />} />
        <Route path="returns" element={<ReturnsScreen />} />
        <Route path="inventory" element={<ProductList />} />
        <Route path="inventory/adjust" element={<InventoryAdjust />} />
        <Route path="customers" element={<CustomerList />} />
        <Route path="cash-recon" element={<CashReconScreen />} />
        <Route path="reports" element={<SalesReport />} />
        <Route path="admin" element={
          <PermissionGuard requiredPermission="admin_access">
            <AdminPanel />
          </PermissionGuard>
        } />
        <Route path="vendors" element={<VendorScreen />} />
        <Route path="purchase-orders" element={<POScreen />} />
        <Route path="label-manager" element={<LabelManager />} />
        <Route path="settings" element={<StoreSettings />} />
      </Route>
    </Routes>
  );
}
