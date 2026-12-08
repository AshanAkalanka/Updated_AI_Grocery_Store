import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Package, Truck, ShoppingCart,
  MessageSquare, Bot, BarChart2, Settings, Search, Bell, Building2, Menu, X, BrainCircuit, Store, LogOut, Mail
} from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../hooks/useNotifications';

import AdminOrders from './AdminOrders';
import AdminInventory from './AdminInventory';
import AdminSuppliers from './AdminSuppliers';
import AdminDelivery from './AdminDelivery';
import AdminDashboard from './AdminDashboard';
import AdminUsers from './AdminUsers';
import AdminDrivers from './AdminDrivers';
import AdminChatbot from './AdminChatbot';
import AdminFeedback from './AdminFeedback';
import AdminReports from './AdminReports';
import AdminForecasting from './AdminForecasting';
import AdminContact from './AdminContact';
import './AdminPanel.css';

function AdminPanel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';
  const navigate = useNavigate();
  const { userData, logout } = useAuth();

  // Derive admin initials from real user data
  const adminInitials = userData
    ? `${(userData.first_name || '')[0] || ''}${(userData.last_name || '')[0] || ''}`.toUpperCase() || 'AD'
    : 'AD';
  const adminName = userData ? `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || 'Admin' : 'Admin';

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // ── Real-time notification count via WebSocket (falls back to REST polling) ─
  const { unreadCount, clearCount } = useNotifications({ isLoggedIn: true, userRole: 'admin' });

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/orders/notifications');
      if (res.data) setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleNotifications = () => {
    if (!showNotifications) {
      fetchNotifications(); // Fetch fresh data when opening
      clearCount();         // Clear the unread badge
    }
    setShowNotifications(!showNotifications);
  };

  const handleTabChange = (tabName) => {
    setSearchParams({ tab: tabName });
    setIsMobileMenuOpen(false);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'inventory', label: 'Products & Inventory', icon: Package },
    { id: 'suppliers', label: 'Suppliers', icon: Building2 },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'drivers', label: 'Drivers', icon: Truck },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
    { id: 'chatbot', label: 'Chatbot Support', icon: Bot },
    { id: 'forecasting', label: 'AI Insights', icon: BrainCircuit },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart2 },
    { id: 'contact', label: 'Contact Messages', icon: Mail },
    { id: 'delivery', label: 'Settings', icon: Settings },
  ];
  const activeItem = navItems.find((item) => item.id === activeTab) || navItems[0];

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="admin-brand" onClick={() => navigate('/')} role="button" tabIndex="0" onKeyDown={(event) => event.key === 'Enter' && navigate('/')}>
          <span className="admin-brand-mark"><img src="/logo.png" alt="" /></span>
          <span className="admin-brand-copy">
            <strong>FreshCart</strong>
            <span>Management suite</span>
          </span>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          <span className="admin-nav-label">Workspace</span>
          <div className="admin-nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={`admin-nav-item ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                {item.label}
              </button>
            );
          })}
          </div>
        </nav>

        <div className="admin-sidebar-footer">
          <button type="button" className="admin-sidebar-action" onClick={() => navigate('/')}>
            <Store size={16} /> View store
          </button>
          <button type="button" className="admin-sidebar-action" onClick={logout} aria-label="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {isMobileMenuOpen && <button className="admin-mobile-overlay" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close admin navigation" />}

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-start">
            <button className="admin-hamburger" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle admin navigation">
              {isMobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
            <div className="admin-page-title">
              <strong>{activeItem.label}</strong>
              <span>FreshCart administration</span>
            </div>
            <label className="admin-search">
              <Search size={17} />
              <input
                type="search"
                placeholder={`Search ${activeItem.label.toLowerCase()}...`}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label={`Search ${activeItem.label}`}
              />
            </label>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-notifications">
              <button type="button" className="admin-icon-button" onClick={toggleNotifications} aria-label="Order notifications">
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="admin-notification-count">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="admin-notification-popover">
                  <div className="admin-notification-header">
                    <h3>Recent order activity</h3>
                  </div>
                  <div className="admin-notification-list">
                    {notifications.length === 0 ? (
                      <p className="admin-notification-empty">No recent activity.</p>
                    ) : (
                      notifications.map((notif, idx) => (
                        <button
                          type="button"
                          key={idx}
                          onClick={() => { handleTabChange('orders'); setShowNotifications(false); }}
                          className="admin-notification-item"
                        >
                          <strong>Order #{notif.order_id}</strong>
                          <span>Status updated to {notif.status}</span>
                          <small>{new Date(notif.changed_at).toLocaleString()}</small>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="admin-profile">
              <div className="admin-profile-avatar">{adminInitials}</div>
              <div className="admin-profile-copy">
                <strong>{adminName}</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <main className="admin-content">
          {activeTab === 'dashboard'   && <AdminDashboard />}
          {activeTab === 'inventory'   && <AdminInventory searchQuery={searchQuery} />}
          {activeTab === 'suppliers'   && <AdminSuppliers />}
          {activeTab === 'orders'      && <AdminOrders searchQuery={searchQuery} />}
          {activeTab === 'delivery'    && <AdminDelivery />}
          {activeTab === 'users'       && <AdminUsers searchQuery={searchQuery} />}
          {activeTab === 'drivers'     && <AdminDrivers searchQuery={searchQuery} />}
          {activeTab === 'chatbot'     && <AdminChatbot />}
          {activeTab === 'contact'     && <AdminContact />}
          {activeTab === 'forecasting' && <AdminForecasting />}
          {activeTab === 'feedback'    && <AdminFeedback />}
          {activeTab === 'reports'     && <AdminReports />}
        </main>
      </div>
    </div>
  );
}

export default AdminPanel;
