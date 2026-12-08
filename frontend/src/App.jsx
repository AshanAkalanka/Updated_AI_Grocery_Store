import React, { useEffect, useState } from 'react';
import {
  BrowserRouter as Router,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  RotateCcw,
  Settings,
  ShoppingCart,
  User,
  X,
  Clock3,
  Mail,
  MapPin,
} from 'lucide-react';
import './App.css';

import Home from './pages/Home';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminPanel from './pages/AdminPanel';
import Notifications from './pages/Notifications';
import ProductDetails from './pages/ProductDetails';
import CustomerDashboard from './pages/CustomerDashboard';
import Feedback from './pages/Feedback';
import DriverDashboard from './pages/DriverDashboard';
import About from './pages/About';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import { Page401, Page403, Page404 } from './pages/ErrorPages';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useNotifications } from './hooks/useNotifications';
import FloatingChat from './components/FloatingChat';

function ProtectedRoute({ children, requiredRole }) {
  const { isLoggedIn, userRole, authLoading } = useAuth();

  if (authLoading) {
    return <div className="session-loader">Verifying session…</div>;
  }
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (requiredRole && userRole !== requiredRole) return <Navigate to="/403" replace />;
  return children;
}

function NavBar() {
  const { isLoggedIn, userRole, logout, userData } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { unreadCount, clearCount } = useNotifications({ isLoggedIn, userRole });

  useEffect(() => {
    if (location.pathname === '/notifications') clearCount();
    setMobileOpen(false);
  }, [location.pathname, clearCount]);

  const displayName = userData
    ? (userData.first_name || userData.email?.split('@')[0] || 'Account')
    : null;

  return (
    <header className="store-header">
      <div className="store-announcement">
        <span>Islandwide delivery and easy store pickup</span>
        <span>Fresh picks. Fair prices. Every day.</span>
      </div>

      <div className="store-primary">
        <Link to="/" className="store-brand" aria-label="FreshCart home">
          <span className="store-brand-mark"><img src="/logo.png" alt="" /></span>
          <span><strong>FreshCart</strong><small>fresh market</small></span>
        </Link>

        <nav className={`store-secondary ${mobileOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <Link to="/">Home</Link>
          <a href="/#best-sellers">Best sellers</a>
          <a href="/#categories">Shop by category</a>
          <a href="/#all-products">All products</a>
          {isLoggedIn && <Link to="/feedback"><MessageSquare size={15} /> Feedback</Link>}
          {userRole === 'admin' && <Link to="/admin"><Settings size={15} /> Admin</Link>}
          {userRole === 'driver' && <Link to="/driver"><LayoutDashboard size={15} /> Driver portal</Link>}
          {isLoggedIn ? (
            <button onClick={logout}><LogOut size={15} /> Logout</button>
          ) : (
            <div className="store-mobile-auth">
              <Link to="/login">Sign in</Link>
              <Link to="/register" className="store-register-link">Create account</Link>
            </div>
          )}
        </nav>

        <nav className="store-actions" aria-label="Account actions">
          <Link to="/orders" className="store-action-link">
            <RotateCcw size={21} />
            <span><small>Quick access</small>My orders</span>
          </Link>
          <Link to="/dashboard" className="store-action-link">
            <User size={22} />
            <span><small>{isLoggedIn ? 'Welcome back' : 'Sign in'}</small>{displayName || 'Account'}</span>
          </Link>
          {isLoggedIn && (
            <Link to="/notifications" className="store-icon-link" aria-label="Notifications">
              <Bell size={22} />
              {unreadCount > 0 && <span className="store-count">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </Link>
          )}
          <Link to="/cart" className="store-cart-link">
            <ShoppingCart size={24} />
            <span><small>Shopping</small>Cart</span>
          </Link>
        </nav>

        <button
          className="store-menu-button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {mobileOpen && (
        <button
          className="store-nav-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}
    </header>
  );
}

function TitleUpdater() {
  const location = useLocation();

  useEffect(() => {
    const titleMap = {
      '/': 'Home | FreshCart Supermarket',
      '/cart': 'Your Shopping Cart | FreshCart',
      '/orders': 'My Orders | FreshCart Supermarket',
      '/login': 'Login | FreshCart Support',
      '/register': 'Create Account | FreshCart',
      '/about': 'About Us | FreshCart',
      '/faq': 'FAQ | FreshCart',
      '/contact': 'Contact Us | FreshCart',
      '/admin': 'Admin Control Panel | FreshCart',
      '/notifications': 'Notifications | FreshCart',
      '/feedback': 'Customer Feedback | FreshCart',
      '/dashboard': 'Customer Dashboard | FreshCart',
      '/driver': 'Driver Portal | FreshCart Logistics',
      '/401': '401 — Authentication Required | FreshCart',
      '/403': '403 — Access Denied | FreshCart',
      '/404': '404 — Page Not Found | FreshCart',
    };
    document.title = titleMap[location.pathname] || 'FreshCart Supermarket';
  }, [location]);

  return null;
}

function SiteFooter({ isLoggedIn }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer" id="site-footer">
      <div className="site-footer-main">
        <div className="site-footer-brand">
          <Link to="/" className="site-footer-logo">
            <span className="site-footer-logo-mark"><img src="/logo.png" alt="FreshCart logo" /></span>
            <span><strong>FreshCart</strong><small>fresh market</small></span>
          </Link>
          <p>
            Everyday groceries, household essentials and trusted local favourites,
            delivered with care or prepared for easy pickup.
          </p>
          <div className="site-footer-contact">
            <span><MapPin size={16} /> Serving communities across Sri Lanka</span>
            <a href="mailto:support@freshcart.lk"><Mail size={16} /> support@freshcart.lk</a>
            <span><Clock3 size={16} /> Support available daily, 8 AM–8 PM</span>
          </div>
        </div>

        <div className="site-footer-column">
          <h3>Shop</h3>
          <a href="/#categories">Categories</a>
          <a href="/#best-sellers">Best sellers</a>
          <a href="/#all-products">All groceries</a>
          <a href="/#all-products">Delivery and pickup</a>
        </div>

        <div className="site-footer-column">
          <h3>My FreshCart</h3>
          <Link to="/dashboard">My account</Link>
          <Link to="/cart">Shopping cart</Link>
          <Link to="/orders">My orders</Link>
          <Link to="/notifications">Notifications</Link>
        </div>

        <div className="site-footer-column">
          <h3>Help and support</h3>
          <Link to="/about">About us</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/contact">Contact us</Link>
          <Link to="/feedback">Share feedback</Link>
        </div>
      </div>

      <div className="site-footer-benefits">
        <span><strong>Secure checkout</strong> Protected order processing</span>
        <span><strong>Flexible fulfilment</strong> Delivery or store pickup</span>
        <span><strong>Freshness focused</strong> Quality checked products</span>
      </div>

      <div className="site-footer-bottom">
        <span>© {currentYear} FreshCart. All rights reserved.</span>
        <div>
          <span>Cash on delivery</span>
          <span>PayHere</span>
          <span>Store pickup</span>
        </div>
      </div>
    </footer>
  );
}

function AppShell() {
  const { isLoggedIn, isActive } = useAuth();
  const location = useLocation();
  const isStorefront = location.pathname === '/';
  const isAdmin = location.pathname === '/admin';
  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  const routeShellClass = isStorefront
    ? 'app-route-shell app-route-shell--storefront'
    : isAdmin
      ? 'app-route-shell app-route-shell--admin'
      : isAuthPage
        ? 'app-route-shell app-route-shell--auth'
        : 'app-route-shell app-route-shell--customer';

  return (
    <div className="app-shell">
      {!isAuthPage && <NavBar />}

      {isLoggedIn && !isActive && (
        <div className="account-suspended">
          Your account has been suspended. Contact{' '}
          <a href="mailto:support@freshcart.lk">support@freshcart.lk</a>
        </div>
      )}

      <main className={routeShellClass}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminPanel /></ProtectedRoute>} />
          <Route path="/driver" element={<ProtectedRoute requiredRole="driver"><DriverDashboard /></ProtectedRoute>} />

          <Route path="/401" element={<Page401 />} />
          <Route path="/403" element={<Page403 />} />
          <Route path="/404" element={<Page404 />} />
          <Route path="*" element={<Page404 />} />
        </Routes>
      </main>

      {!isAuthPage && <SiteFooter isLoggedIn={isLoggedIn} />}
      {!isAuthPage && <FloatingChat />}
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <TitleUpdater />
          <AppShell />
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
