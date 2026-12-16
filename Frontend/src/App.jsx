import { Routes, Route } from 'react-router-dom';

import StorefrontLayout from './layouts/StorefrontLayout';
import AccountLayout from './layouts/AccountLayout';
import AdminLayout from './layouts/AdminLayout';
import AuthShell from './layouts/AuthShell';
import { UserRoute, AdminRoute } from './components/protected/RouteGuards';

// Storefront
import Home from './pages/storefront/Home';
import Catalog from './pages/storefront/Catalog';
import ProductDetail from './pages/storefront/ProductDetail';
import Reviews from './pages/storefront/Reviews';
import Cart from './pages/storefront/Cart';
import CheckoutDelivery from './pages/storefront/CheckoutDelivery';
import CheckoutPayment from './pages/storefront/CheckoutPayment';
import PaymentResult from './pages/storefront/PaymentResult';

// Auth
import CreateAccount from './pages/auth/CreateAccount';
import VerifyAccount from './pages/auth/VerifyAccount';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import SetNewPassword from './pages/auth/SetNewPassword';

// Account
import Profile from './pages/account/Profile';
import Security from './pages/account/Security';
import Addresses from './pages/account/Addresses';
import Wishlist from './pages/account/Wishlist';
import RecentlyViewed from './pages/account/RecentlyViewed';
import MyOrders from './pages/account/MyOrders';
import OrderDetail from './pages/account/OrderDetail';
import Transactions from './pages/account/Transactions';

// Admin
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import ProductForm from './pages/admin/ProductForm';
import AdminOrders from './pages/admin/Orders';
import ManageOrder from './pages/admin/ManageOrder';
import AbandonedCarts from './pages/admin/AbandonedCarts';
import Users from './pages/admin/Users';
import UserDetail from './pages/admin/UserDetail';

// System
import SystemStatus from './pages/system/SystemStatus';
import UiStates from './pages/system/UiStates';
import NotFound from './pages/system/NotFound';

export default function App() {
  return (
    <Routes>
      {/* Storefront + checkout */}
      <Route element={<StorefrontLayout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<Catalog />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="product/:id/reviews" element={<Reviews />} />
        <Route path="cart" element={<Cart />} />
        <Route path="system-status" element={<SystemStatus />} />
        <Route path="ui-states" element={<UiStates />} />
        <Route element={<UserRoute />}>
          <Route path="checkout" element={<CheckoutDelivery />} />
          <Route path="checkout/payment" element={<CheckoutPayment />} />
          <Route path="checkout/result" element={<PaymentResult />} />
        </Route>
      </Route>

      {/* Auth */}
      <Route element={<AuthShell />}>
        <Route path="signup" element={<CreateAccount />} />
        <Route path="verify" element={<VerifyAccount />} />
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:userId" element={<SetNewPassword />} />
      </Route>

      {/* Account */}
      <Route element={<UserRoute />}>
        <Route path="account" element={<AccountLayout />}>
          <Route path="profile" element={<Profile />} />
          <Route path="security" element={<Security />} />
          <Route path="addresses" element={<Addresses />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="recently-viewed" element={<RecentlyViewed />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="transactions" element={<Transactions />} />
        </Route>
      </Route>

      {/* Admin */}
      <Route element={<AdminRoute />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<ManageOrder />} />
          <Route path="abandoned-carts" element={<AbandonedCarts />} />
          <Route path="users" element={<Users />} />
          <Route path="users/:id" element={<UserDetail />} />
          <Route path="system-status" element={<SystemStatus />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
