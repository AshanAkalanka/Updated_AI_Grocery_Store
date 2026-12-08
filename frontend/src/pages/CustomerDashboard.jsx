import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, Truck, AlertCircle, Package, User, Edit2, MapPin, Save, X, DollarSign, ShoppingBag, ShoppingCart, MessageSquare, ChevronRight } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../api';

const STATUS_STYLES = {
  Delivered:  { bg: '#eefcf2', color: '#00a247', icon: CheckCircle },
  Processing: { bg: '#eff6ff', color: '#3b82f6', icon: Clock },
  Shipped:    { bg: '#faf5ff', color: '#a855f7', icon: Truck },
  Pending:    { bg: '#fffbeb', color: '#f59e0b', icon: AlertCircle },
};

function CustomerDashboard() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState({ first_name: '', last_name: '', phone_number: '' });
  const [phoneError, setPhoneError] = useState('');
  
  const fileInputRef = React.useRef(null);
  const [avatarUrl, setAvatarUrl] = useState(() => localStorage.getItem('profileAvatar') || '');

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result);
        localStorage.setItem('profileAvatar', reader.result);
        addToast('Profile photo updated!', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [editAddressForm, setEditAddressForm] = useState({ house_no_lane: '', street_name: '', city: '', postal_code: '' });

  // Saved Addresses
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ house_no_lane: '', street_name: '', city: '', postal_code: '', is_default: false });

  const fetchDashboardData = () => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }

    Promise.all([
      api.get('/orders/my-stats').then(r => r.data),
      api.get('/users/me').then(r => r.data),
    ]).then(([statsData, profileData]) => {
      setStats(statsData);
      setProfile(profileData);
      if (profileData) {
        setEditProfileForm({
          first_name: profileData.first_name || '',
          last_name: profileData.last_name || '',
          phone_number: profileData.phone_number || ''
        });
        setEditAddressForm({
          house_no_lane: profileData.address?.house_no_lane || '',
          street_name: profileData.address?.street_name || '',
          city: profileData.address?.city || '',
          postal_code: profileData.address?.postal_code || ''
        });
      }
    }).finally(() => setLoading(false));
  };

  const fetchSavedAddresses = async () => {
    try {
      const res = await api.get('/users/addresses');
      setSavedAddresses(res.data || []);
    } catch {
      setSavedAddresses([]);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchSavedAddresses();
  }, [navigate]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddress.city.trim()) { addToast('City is required', 'error'); return; }
    try {
      await api.post('/users/addresses', newAddress);
      addToast('Address saved!', 'success');
      setNewAddress({ house_no_lane: '', street_name: '', city: '', postal_code: '', is_default: false });
      setShowAddAddressForm(false);
      fetchSavedAddresses();
    } catch {
      addToast('Failed to save address', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/users/addresses/${id}`);
      addToast('Address removed', 'success');
      fetchSavedAddresses();
    } catch {
      addToast('Failed to remove address', 'error');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await api.put(`/users/addresses/${id}/default`);
      fetchSavedAddresses();
    } catch {
      addToast('Failed to update default', 'error');
    }
  };

  const validatePhone = (value) => {
    if (!value || !value.trim()) return 'Phone number is required';
    // Local: exactly 10 digits starting with 07
    // International: + followed by 7–15 digits
    const localRegex = /^07\d{8}$/;
    const intlRegex = /^\+\d{7,15}$/;
    if (!localRegex.test(value.trim()) && !intlRegex.test(value.trim())) {
      return 'Enter a valid number: 10-digit local (07XXXXXXXX) or international (+94XXXXXXXXX)';
    }
    return '';
  };

  const handlePhoneChange = (value) => {
    setEditProfileForm(f => ({ ...f, phone_number: value }));
    setPhoneError(validatePhone(value));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const err = validatePhone(editProfileForm.phone_number);
    if (err) { setPhoneError(err); return; }
    try {
      const res = await api.put('/users/me', editProfileForm);
      if (res.status < 300) {
        setIsEditingProfile(false);
        setPhoneError('');
        fetchDashboardData();
        addToast('Profile updated successfully!', 'success');
      } else {
        addToast('Failed to update profile. Please try again.', 'error');
      }
    } catch (err) {
      addToast(err.response?.data?.detail || 'Error connecting to server.', 'error');
    }
  };

  const handleAddressSave = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/users/me/address', editAddressForm);
      if (res.status < 300) {
        setIsEditingAddress(false);
        fetchDashboardData();
        addToast('Delivery address updated!', 'success');
      } else {
        addToast('Failed to update address. Please try again.', 'error');
      }
    } catch {
      addToast('Error connecting to server.', 'error');
    }
  };



  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '100px' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ width: '36px', height: '36px', border: '3px solid var(--border-light)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 14px' }}></div>
          <p>Loading your dashboard...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  const initials = profile ? `${profile.name?.charAt(0) || ''}`.toUpperCase() : 'U';
  const statsCards = [
    { label: 'Total Orders', value: stats?.total_orders ?? 0, icon: Package, color: '#3b82f6' },
    { label: 'Total Spent', value: `Rs. ${(stats?.total_spent ?? 0).toFixed(2)}`, icon: DollarSign, color: 'var(--color-primary)' },
  ];

  const quickLinks = [
    { label: 'Browse Store', icon: ShoppingBag, path: '/', color: 'var(--color-primary)' },
    { label: 'My Cart', icon: ShoppingCart, path: '/cart', color: '#3b82f6' },
    { label: 'My Orders', icon: Package, path: '/orders', color: '#f59e0b' },
    { label: 'Leave Feedback', icon: MessageSquare, path: '/feedback', color: '#8b5cf6' },
  ];

  return (
    <div className="freshcart-page freshcart-dashboard-page" style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 20px', backgroundColor: '#ffffff' }}>
      
      {/* 1. Your Details Section */}
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', color: '#111827' }}>Your details</h1>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold', overflow: 'hidden' }}>
          {avatarUrl ? (
            <img src={avatarUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            initials
          )}
        </div>
        <input type="file" accept="image/*" ref={fileInputRef} hidden onChange={handleImageUpload} />
        <button onClick={() => fileInputRef.current.click()} style={{ background: 'none', border: 'none', color: '#166534', fontWeight: '600', fontSize: '14px', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
          Edit account photo
        </button>
      </div>

      {/* 2. Personal Information */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827', margin: 0 }}>Personal information</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setIsEditingProfile(true)} style={{ padding: '6px 16px', borderRadius: '9999px', border: '1px solid #d1d5db', background: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer', color: '#374151', transition: 'background 0.15s' }}>Edit details</button>
        </div>
      </div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: '16px', padding: '24px', marginBottom: '40px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Full legal first and middle names</div>
          <div style={{ fontSize: '14px', color: '#111827', fontWeight: '500' }}>{profile?.first_name || 'Not set'}</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Full legal last name(s)</div>
          <div style={{ fontSize: '14px', color: '#111827', fontWeight: '500' }}>{profile?.last_name || 'Not set'}</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Email address</div>
          <div style={{ fontSize: '14px', color: '#111827', fontWeight: '500' }}>{profile?.email || '*****'}</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Phone</div>
          <div style={{ fontSize: '14px', color: '#111827', fontWeight: '500' }}>{profile?.phone_number || '*****'}</div>
        </div>
      </div>

      {/* 3. Personal Address */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827', margin: 0 }}>Personal address</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setIsEditingAddress(true)} style={{ padding: '6px 16px', borderRadius: '9999px', border: '1px solid #d1d5db', background: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer', color: '#374151', transition: 'background 0.15s' }}>Edit details</button>
        </div>
      </div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: '16px', padding: '24px', marginBottom: '40px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Country</div>
          <div style={{ fontSize: '14px', color: '#111827', fontWeight: '500' }}>Sri Lanka</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>City</div>
          <div style={{ fontSize: '14px', color: '#111827', fontWeight: '500' }}>{profile?.address?.city || '*****'}</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Address</div>
          <div style={{ fontSize: '14px', color: '#111827', fontWeight: '500' }}>{profile?.address ? `${profile.address.house_no_lane}, ${profile.address.street_name}` : '*****'}</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Postal code</div>
          <div style={{ fontSize: '14px', color: '#111827', fontWeight: '500' }}>{profile?.address?.postal_code || '*****'}</div>
        </div>
      </div>

      {/* 4. Stats & Quick Links Styled Similar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827', margin: 0 }}>Account Overview</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '40px' }}>
        {statsCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={{ border: '1px solid #e5e7eb', borderRadius: '16px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '6px' }}>{label}</p>
              <p style={{ fontSize: '28px', fontWeight: '700', color: '#111827' }}>{value}</p>
            </div>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={24} color={color} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', marginBottom: '40px' }}>
        {/* Recent Orders */}
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827' }}>Recent Orders</h3>
            <button onClick={() => navigate('/orders')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: '500' }}>
              View all <ChevronRight size={14} />
            </button>
          </div>

          {(!stats?.recent_orders || stats.recent_orders.length === 0) ? (
            <p style={{ color: 'var(--text-light)', fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>No orders yet. Start shopping!</p>
          ) : (
            stats.recent_orders.map((order, i) => {
              const st = STATUS_STYLES[order.status] || { bg: '#f3f4f6', color: '#6b7280', icon: Package };
              const Icon = st.icon;
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: i < stats.recent_orders.length - 1 ? '1px solid #e5e7eb' : 'none' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontWeight: '600', fontSize: '14px', color: '#111827' }}>Order #{order.id}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: '500', backgroundColor: st.bg, color: st.color, width: 'fit-content' }}>
                      <Icon size={10} /> {order.status}
                    </span>
                  </div>
                  <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>Rs. {order.total?.toFixed(2)}</span>
                </div>
              );
            })
          )}
        </div>

        {/* Quick Links */}
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', marginBottom: '16px' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {quickLinks.map(({ label, icon: Icon, path, color }) => (
              <button key={label} onClick={() => navigate(path)} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: 'white', cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s', justifyContent: 'space-between' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={17} color={color} />
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: '500', color: '#111827' }}>{label}</span>
                </div>
                <ChevronRight size={16} color="#6b7280" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Saved Addresses Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          Saved Addresses
        </h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowAddAddressForm(!showAddAddressForm)}
            style={{ padding: '6px 16px', borderRadius: '9999px', border: 'none', background: '#f3e8ff', color: '#6b21a8', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            {showAddAddressForm ? <><X size={14} /> Cancel</> : '+ New'}
          </button>
        </div>
      </div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: '16px', padding: '24px', marginBottom: '40px' }}>
        {showAddAddressForm && (
          <form onSubmit={handleAddAddress} style={{ backgroundColor: '#f9fafb', borderRadius: '12px', padding: '20px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: '#475569', display: 'block', marginBottom: '8px' }}>House No. / Lane</label>
                <input type="text" value={newAddress.house_no_lane} onChange={e => setNewAddress({...newAddress, house_no_lane: e.target.value})} placeholder="No. 12, Lane 3" style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: '#475569', display: 'block', marginBottom: '8px' }}>Street Name</label>
                <input type="text" value={newAddress.street_name} onChange={e => setNewAddress({...newAddress, street_name: e.target.value})} placeholder="Galle Road" style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: '#475569', display: 'block', marginBottom: '8px' }}>City *</label>
                <input required type="text" value={newAddress.city} onChange={e => setNewAddress({...newAddress, city: e.target.value})} placeholder="Colombo" style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: '#475569', display: 'block', marginBottom: '8px' }}>Postal Code</label>
                <input type="text" value={newAddress.postal_code} onChange={e => setNewAddress({...newAddress, postal_code: e.target.value})} placeholder="00300" style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <input type="checkbox" id="is_default_new" checked={newAddress.is_default} onChange={e => setNewAddress({...newAddress, is_default: e.target.checked})} />
              <label htmlFor="is_default_new" style={{ fontSize: '13px', color: '#6b7280', cursor: 'pointer' }}>Set as default address</label>
            </div>
            <button type="submit" style={{ padding: '8px 20px', borderRadius: '9999px', background: '#f3e8ff', color: '#6b21a8', border: 'none', fontWeight: '500', fontSize: '14px', cursor: 'pointer' }}>Save Address</button>
          </form>
        )}

        {savedAddresses.length === 0 && !showAddAddressForm ? (
          <p style={{ color: '#9ca3af', fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>No saved addresses yet. Click "+ New" to save one.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {savedAddresses.map(addr => (
              <div key={addr.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', backgroundColor: addr.is_default ? '#f0fdf4' : '#f9fafb', borderRadius: '10px', border: `1px solid ${addr.is_default ? '#bbf7d0' : '#e5e7eb'}` }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <MapPin size={16} color={addr.is_default ? 'var(--color-primary)' : '#9ca3af'} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#111827' }}>{addr.label || addr.city}</p>
                    {addr.postal_code && <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#6b7280' }}>{addr.postal_code}</p>}
                    {addr.is_default && <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-primary)', backgroundColor: '#dcfce7', padding: '1px 8px', borderRadius: '20px', display: 'inline-block', marginTop: '4px' }}>Default</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {!addr.is_default && (
                    <button onClick={() => handleSetDefault(addr.id)} style={{ background: 'none', border: '1px solid #e5e7eb', borderRadius: '9999px', padding: '4px 12px', fontSize: '12px', cursor: 'pointer', color: '#6b7280', fontWeight: '500' }}>Set Default</button>
                  )}
                  <button onClick={() => handleDeleteAddress(addr.id)} style={{ background: '#fef2f2', border: 'none', borderRadius: '9999px', padding: '4px 12px', fontSize: '12px', cursor: 'pointer', color: '#dc2626', fontWeight: '500' }}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals for Edit Profile / Address */}
      {isEditingProfile && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', padding: '32px', width: '100%', maxWidth: '420px', borderRadius: '20px', position: 'relative', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }}>
            <button onClick={() => setIsEditingProfile(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} color="#6b7280" />
            </button>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '24px', color: '#111827' }}>Edit Profile</h2>
            <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '8px', color: '#475569' }}>First Name</label>
                <input required type="text" value={editProfileForm.first_name} onChange={e => setEditProfileForm({...editProfileForm, first_name: e.target.value})} style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '8px', color: '#475569' }}>Last Name</label>
                <input required type="text" value={editProfileForm.last_name} onChange={e => setEditProfileForm({...editProfileForm, last_name: e.target.value})} style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '8px', color: '#475569' }}>Phone Number</label>
                <input
                  required
                  type="tel"
                  value={editProfileForm.phone_number}
                  onChange={e => handlePhoneChange(e.target.value)}
                  placeholder="07XXXXXXXX or +94XXXXXXXXX"
                  style={{
                    width: '100%', padding: '12px 20px',
                    border: `1px solid ${phoneError ? '#fca5a5' : '#e2e8f0'}`,
                    borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155',
                    backgroundColor: phoneError ? '#fff5f5' : 'white',
                    outline: 'none', boxSizing: 'border-box'
                  }}
                />
                {phoneError && (
                  <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#dc2626' }}>{phoneError}</p>
                )}
                <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#6b7280' }}>
                  Local: 07XXXXXXXX &nbsp;|&nbsp; International: +94XXXXXXXXX
                </p>
              </div>
              <button type="submit" style={{ marginTop: '10px', width: '100%', padding: '10px', borderRadius: '9999px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: '500', fontSize: '15px', cursor: 'pointer' }}>Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {isEditingAddress && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', padding: '32px', width: '100%', maxWidth: '420px', borderRadius: '20px', position: 'relative', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }}>
            <button onClick={() => setIsEditingAddress(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} color="#6b7280" />
            </button>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '24px', color: '#111827' }}>Edit Delivery Address</h2>
            <form onSubmit={handleAddressSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '8px', color: '#475569' }}>House No. / Lane</label>
                <input required type="text" value={editAddressForm.house_no_lane} onChange={e => setEditAddressForm({...editAddressForm, house_no_lane: e.target.value})} style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '8px', color: '#475569' }}>Street Name</label>
                <input required type="text" value={editAddressForm.street_name} onChange={e => setEditAddressForm({...editAddressForm, street_name: e.target.value})} style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '8px', color: '#475569' }}>City</label>
                  <input required type="text" value={editAddressForm.city} onChange={e => setEditAddressForm({...editAddressForm, city: e.target.value})} style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '8px', color: '#475569' }}>Postal Code</label>
                  <input required type="text" value={editAddressForm.postal_code} onChange={e => setEditAddressForm({...editAddressForm, postal_code: e.target.value})} style={{ width: '100%', padding: '12px 20px', border: '1px solid #e2e8f0', borderRadius: '9999px', fontSize: '14px', fontWeight: '400', color: '#334155', boxSizing: 'border-box', outline: 'none' }} />
                </div>
              </div>
              <button type="submit" style={{ marginTop: '10px', width: '100%', padding: '10px', borderRadius: '9999px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: '500', fontSize: '15px', cursor: 'pointer' }}>Save Address</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default CustomerDashboard;
