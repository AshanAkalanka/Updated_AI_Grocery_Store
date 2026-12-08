import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Plus, Edit2 as Edit, Trash2, Search, Phone, Mail, MapPin, X, Check, Download, FileText } from 'lucide-react';
import api from '../api';

function ProductsTab({ products }) {
  const [productSearch, setProductSearch] = useState('');
  const visibleProducts = products.filter(p =>
    p.product_name?.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.sku?.toLowerCase().includes(productSearch.toLowerCase())
  );
  return (
    <div>
      <div style={{ position: 'relative', marginBottom: '12px' }}>
        <Search size={14} color="var(--text-light)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type="text"
          placeholder="Search products..."
          value={productSearch}
          onChange={e => setProductSearch(e.target.value)}
          style={{ width: '100%', padding: '8px 10px 8px 30px', border: '1.5px solid var(--border-light)', borderRadius: '8px', fontSize: '13px', boxSizing: 'border-box' }}
        />
      </div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Showing {visibleProducts.length} of {products.length} products</div>
      {visibleProducts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>No products found.</div>
      ) : (
        <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead style={{ position: 'sticky', top: 0, background: 'white' }}>
              <tr style={{ borderBottom: '2px solid var(--border-light)' }}>
                {['Product', 'SKU', 'Batches', 'Stock'].map(h => <th key={h} style={{ padding: '8px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 8px', fontWeight: '600', color: 'var(--text-main)' }}>{p.product_name}</td>
                  <td style={{ padding: '10px 8px', color: 'var(--text-muted)' }}>{p.sku}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'center' }}>{p.batches}</td>
                  <td style={{ padding: '10px 8px' }}><span style={{ background: '#eefcf2', color: 'var(--color-primary)', padding: '2px 8px', borderRadius: '10px', fontWeight: '600' }}>{p.total_stock}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function TopSuppliersLeaderboard({ suppliers }) {
  const [metric, setMetric] = useState('items_ordered');

  const metrics = [
    { key: 'items_ordered',      label: 'Stock Batches Received', unit: 'batches',  fmt: v => v },
    { key: 'product_count',      label: 'Number of Products',     unit: 'products', fmt: v => v },
    { key: 'total_stock_units',  label: 'Total Stock Units',      unit: 'units',    fmt: v => v },
    { key: 'total_stock_value',  label: 'Total Stock Value (LKR)','unit': 'LKR',   fmt: v => `Rs. ${Number(v).toLocaleString()}` },
  ];

  const selected = metrics.find(m => m.key === metric);
  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
  const barColors = ['linear-gradient(90deg,#f59e0b,#f97316)', '#94a3b8', '#b45309', '#cbd5e1', '#cbd5e1'];

  const top5 = [...suppliers]
    .sort((a, b) => (b[metric] ?? 0) - (a[metric] ?? 0))
    .slice(0, 5);
  const max = top5[0]?.[metric] || 1;

  return (
    <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-main)' }}>🏆 Top 5 Suppliers</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Ranked by {selected.label}</div>
        </div>
        <select
          value={metric}
          onChange={e => setMetric(e.target.value)}
          style={{ padding: '8px 12px', border: '1.5px solid var(--border-light)', borderRadius: '8px', fontSize: '13px', background: 'white', cursor: 'pointer', fontWeight: '600' }}
        >
          {metrics.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
        </select>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {top5.map((s, i) => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ fontSize: '22px', width: '32px', flexShrink: 0 }}>{medals[i]}</span>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-main)' }}>{s.name}</span>
                <span style={{ fontSize: '13px', fontWeight: '700', color: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#b45309' : '#64748b' }}>
                  {selected.fmt(s[metric] ?? 0)}
                </span>
              </div>
              <div style={{ background: '#f1f5f9', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: '999px', width: `${((s[metric] ?? 0) / max) * 100}%`, background: barColors[i], transition: 'width 0.4s ease' }} />
              </div>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace', flexShrink: 0 }}>{s.supplier_code}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SupplierViewModal({ supplierId, categories, onClose }) {
  const [activeTab, setActiveTab] = useState('details');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(`/suppliers/${supplierId}`)
      .then(r => { setData(r.data); setLoading(false); })
      .catch(e => { setError(e.response?.data?.detail || 'Failed to load supplier details'); setLoading(false); });
  }, [supplierId]);

  const catNames = (data?.category_ids || []).map(id => categories.find(c => c.id === id)?.name).filter(Boolean);
  const tabStyle = (t) => ({
    padding: '8px 16px', fontSize: '13px', fontWeight: '600', border: 'none', borderBottom: `2px solid ${activeTab === t ? 'var(--color-primary)' : 'transparent'}`,
    background: 'none', cursor: 'pointer', color: activeTab === t ? 'var(--color-primary)' : 'var(--text-muted)'
  });

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', width: '560px', maxWidth: '95vw', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '8px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-main)', margin: 0, textAlign: 'center' }}>Supplier Details</h2>
          <button onClick={onClose} style={{ position: 'absolute', right: 0, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', padding: '4px' }}><X size={20} /></button>
        </div>
        {data && <div style={{ textAlign: 'center', marginBottom: '16px', fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' }}>{data.supplier_code}</div>}

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-light)', marginBottom: '20px' }}>
          <button style={tabStyle('details')} onClick={() => setActiveTab('details')}>Details</button>
          <button style={tabStyle('products')} onClick={() => setActiveTab('products')}>Products ({data?.product_count ?? 0})</button>
          <button style={tabStyle('history')} onClick={() => setActiveTab('history')}>Edit History ({data?.edit_history?.length ?? 0})</button>
        </div>

        {loading && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading...</div>}
        {error && <div style={{ textAlign: 'center', padding: '20px', color: '#ef4444', fontSize: '14px' }}>⚠ {error}</div>}

        {!loading && activeTab === 'details' && data && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              ['Name', data.name],
              ['Status', data.status],
              ['Contact Person', data.contact_person],
              ['Email', data.contact_email],
              ['Phone', data.contact_phone],
              ['Address', data.address],
              ['Payment Terms', data.payment_terms],
              ['Stock Batches Received', data.items_ordered],
              ['Total Stock Units', data.total_stock_units],
              ['Total Stock Value', `Rs. ${Number(data.total_stock_value).toLocaleString()}`],
              ['Categories', catNames.length ? catNames.join(', ') : 'None']
            ].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{label}</span>
                <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: '500', maxWidth: '55%', textAlign: 'right' }}>
                  {label === 'Status' ? <span style={{ background: val === 'Active' ? '#eefcf2' : '#f1f5f9', color: val === 'Active' ? 'var(--color-primary)' : '#64748b', padding: '3px 10px', borderRadius: '12px', fontWeight: '600', fontSize: '12px' }}>{val}</span> : val}
                </span>
              </div>
            ))}
          </div>
        )}

        {!loading && activeTab === 'products' && (
          <ProductsTab products={data?.products || []} />
        )}

        {!loading && activeTab === 'history' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(!data?.edit_history || data.edit_history.length === 0) ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>No edit history recorded yet.</div>
            ) : data.edit_history.map(h => (
              <div key={h.id} style={{ border: '1px solid var(--border-light)', borderRadius: '10px', padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-primary)' }}>Admin #{h.edited_by}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{h.timestamp ? new Date(h.timestamp).toLocaleString() : ''}</span>
                </div>
                {Object.entries(JSON.parse(h.changes || '{}')).map(([field, change]) => (
                  <div key={field} style={{ fontSize: '13px', marginTop: '4px' }}>
                    <strong>{field}:</strong> <span style={{ color: '#ef4444' }}>{change.from}</span> → <span style={{ color: '#10b981' }}>{change.to}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SupplierModal({ onClose, onSaved, initial = null, availableCategories = [] }) {
  const isEdit = !!initial;
  const autoCode = `SUP-${Math.floor(100000 + Math.random() * 900000)}`;
  const [form, setForm] = useState(initial || { supplier_code: autoCode, name: '', contact_email: '', contact_phone: '', contact_person: '', address: '', payment_terms: 'Net 30', status: 'Active', category_ids: [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Supplier name is required'); return; }
    if (form.contact_phone && !/^(\d{10}|\+\d{10,15})$/.test(form.contact_phone.replace(/[\s-]/g, ''))) {
        setError('Phone number must be exactly 10 digits or international format (e.g. +94711234567)');
        return;
    }
    if (form.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email.trim())) {
        setError('Please enter a valid email address');
        return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/suppliers/${initial.id}`, form);
      } else {
        await api.post('/suppliers/', form);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = { width: '100%', padding: '10px 14px', border: '1.5px solid var(--border-light)', borderRadius: '8px', fontSize: '14px', color: 'var(--text-main)', backgroundColor: '#fafafa', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', width: '480px', maxWidth: '90vw', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>
            {isEdit ? 'Edit Supplier' : 'Add New Supplier'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        {error && <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>{error}</div>}

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase' }}>Supplier Code *</label>
              <div style={{ position: 'relative' }}>
                <input style={{ ...inputStyle, color: isEdit ? 'var(--text-main)' : '#64748b' }} name="supplier_code" value={form.supplier_code || autoCode} onChange={handle} readOnly={!isEdit} />
                {!isEdit && <span style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '11px', color: 'var(--color-primary)', fontWeight: '700' }}>Auto</span>}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase' }}>Status *</label>
              <select style={inputStyle} name="status" value={form.status} onChange={handle} required>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase' }}>Company Name *</label>
              <input style={inputStyle} name="name" placeholder="Company Ltd." value={form.name} onChange={handle} required />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Contact Person *</label>
              <input style={inputStyle} name="contact_person" placeholder="John Doe" value={form.contact_person} onChange={handle} required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phone *</label>
              <input style={inputStyle} name="contact_phone" placeholder="+94 77 123 4567" value={form.contact_phone} onChange={handle} required />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email *</label>
            <input style={inputStyle} name="contact_email" type="email" placeholder="supplier@company.com" value={form.contact_email} onChange={handle} required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Address *</label>
            <input style={inputStyle} name="address" placeholder="Colombo, Sri Lanka" value={form.address} onChange={handle} required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Payment Terms *</label>
            <select style={inputStyle} name="payment_terms" value={form.payment_terms} onChange={handle} required>
              <option value="Net 30">Net 30</option>
              <option value="Net 60">Net 60</option>
              <option value="Cash on Delivery">Cash on Delivery</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase' }}>Categories</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {availableCategories.map(cat => (
                <label key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', background: '#f0fdf4', padding: '4px 8px', borderRadius: '16px', border: '1px solid #dcfce7' }}>
                  <input type="checkbox" checked={(form.category_ids || []).includes(cat.id)} onChange={(e) => {
                    const ids = new Set(form.category_ids || []);
                    if (e.target.checked) ids.add(cat.id); else ids.delete(cat.id);
                    setForm({ ...form, category_ids: Array.from(ids) });
                  }} />
                  {cat.name}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: '8px', border: '1px solid var(--border-light)', backgroundColor: 'white', cursor: 'pointer', fontSize: '14px', color: 'var(--text-muted)', fontWeight: '500' }}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary" style={{ flex: 2, padding: '11px', borderRadius: '8px', fontSize: '14px' }}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Supplier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AdminSuppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [sortOrder, setSortOrder] = useState('Name A-Z');
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [viewingSupplier, setViewingSupplier] = useState(null);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [supRes, catRes] = await Promise.all([
        api.get('/suppliers/'),
        api.get('/inventory/categories')
      ]);
      setSuppliers(supRes.data);
      setCategories(catRes.data);
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    try {
      await api.delete(`/suppliers/${id}`);
      setSuppliers(prev => prev.filter(s => s.id !== id));
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchData(); }, []);

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Status', 'Contact Person', 'Email', 'Phone', 'Address', 'Payment Terms', 'Products'];
    const rows = filtered.map(s => [s.id, s.name, s.status, s.contact_person, s.contact_email, s.contact_phone, s.address, s.payment_terms, s.product_count]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'suppliers.csv'; a.click();
  };

  const exportPDF = () => {
    const win = window.open('', '_blank');
    const rows = filtered.map(s => `<tr><td>${s.id}</td><td>${s.name}</td><td>${s.status}</td><td>${s.contact_person}</td><td>${s.contact_email}</td><td>${s.contact_phone}</td><td>${s.address}</td><td>${s.payment_terms}</td></tr>`).join('');
    win.document.write(`<html><head><title>Suppliers</title><style>body{font-family:sans-serif;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;font-size:12px}th{background:#f0fdf4;color:#166534}</style></head><body><h2>Supplier Directory</h2><table><thead><tr><th>ID</th><th>Name</th><th>Status</th><th>Contact</th><th>Email</th><th>Phone</th><th>Address</th><th>Payment Terms</th></tr></thead><tbody>${rows}</tbody></table></body></html>`);
    win.document.close(); win.print();
  };

  let filtered = suppliers.filter(s => {
    const matchesSearch = s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.contact_person?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.contact_email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || s.status === statusFilter;
    const matchesCategory = categoryFilter === 'All Categories' || 
      (s.category_ids || []).some(id => categories.find(c => c.id === id)?.name === categoryFilter);
    return matchesSearch && matchesStatus && matchesCategory;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sortOrder === 'Name A-Z') return a.name.localeCompare(b.name);
    if (sortOrder === 'Name Z-A') return b.name.localeCompare(a.name);
    if (sortOrder === 'Products') return (b.product_count ?? 0) - (a.product_count ?? 0);
    return 0;
  });

  return (
    <div>
      {showModal && (
        <SupplierModal
          initial={editingSupplier}
          availableCategories={categories}
          onClose={() => { setShowModal(false); setEditingSupplier(null); }}
          onSaved={fetchData}
        />
      )}
      {viewingSupplier && <SupplierViewModal supplierId={viewingSupplier} categories={categories} onClose={() => setViewingSupplier(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px' }}>
        <div>
          <h1 className="text-title" style={{ fontSize: '28px', marginBottom: '6px' }}>Supplier Management</h1>
          <p className="text-subtitle" style={{ fontSize: '14px', margin: 0 }}>Maintain supplier records, monitor availability, and keep vendor data clean for smoother daily operations.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button onClick={exportCSV} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>
            <Download size={15} /> Export CSV
          </button>
          <button onClick={exportPDF} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#dc2626' }}>
            <FileText size={15} /> Export PDF
          </button>
          <button className="btn btn-primary" onClick={() => { setEditingSupplier(null); setShowModal(true); }} style={{ padding: '10px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: '600' }}>
            <Plus size={16} /> Add Supplier
          </button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div className="card" style={{ padding: '20px', borderLeft: '4px solid var(--color-primary)' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Total Suppliers</div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-main)' }}>{suppliers.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>All vendor records</div>
        </div>
        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: '12px', color: '#059669', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Active</div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#059669' }}>{suppliers.filter(s => s.status === 'Active').length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Ready for operations</div>
        </div>
        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #64748b' }}>
          <div style={{ fontSize: '12px', color: '#475569', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Inactive</div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#475569' }}>{suppliers.filter(s => s.status !== 'Active').length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Archived or paused</div>
        </div>
        <div className="card" style={{ padding: '20px', borderLeft: '4px solid #3b82f6' }}>
          <div style={{ fontSize: '12px', color: '#2563eb', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Categories</div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#2563eb' }}>{categories.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>Tracked product groups</div>
        </div>
      </div>

      {/* Top 5 Suppliers Leaderboard */}
      {suppliers.length > 0 && <TopSuppliersLeaderboard suppliers={suppliers} />}

      <div className="card" style={{ padding: '24px' }}>
        <div className="admin-filter-container" style={{ marginBottom: '20px' }}>
          <div className="admin-filter-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by name, code, phone, or category..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <select className="admin-filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
          <select className="admin-filter-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option>All Categories</option>
            {categories.map(c => <option key={c.id}>{c.name}</option>)}
          </select>
          <select className="admin-filter-select" value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
            <option>Name A-Z</option>
            <option>Name Z-A</option>
            <option>Products</option>
          </select>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-light)' }}>
                {['Code', 'Company / Name', 'Contact', 'Address', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 10px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-light)' }}>
                  <Building2 size={36} style={{ marginBottom: '10px', opacity: 0.3 }} />
                  <p>No suppliers found. Add your first supplier!</p>
                </td></tr>
              ) : (
                filtered.map(s => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '14px 10px', fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', fontFamily: 'monospace' }}>{s.supplier_code}</td>
                    <td style={{ padding: '14px 10px', fontWeight: '600', color: 'var(--text-main)', fontSize: '14px' }}>{s.name}</td>
                    <td style={{ padding: '14px 10px', fontSize: '13px', color: 'var(--text-muted)' }}>
                      <div>{s.contact_person}</div>
                      <div>{s.contact_email}</div>
                      <div>{s.contact_phone}</div>
                    </td>
                    <td style={{ padding: '14px 10px', fontSize: '13px', color: 'var(--text-muted)' }}>{s.address}</td>
                    <td style={{ padding: '14px 10px' }}>
                      <span style={{ backgroundColor: s.status === 'Active' ? '#eefcf2' : '#f1f5f9', color: s.status === 'Active' ? 'var(--color-primary)' : '#64748b', fontSize: '12px', fontWeight: '600', padding: '4px 10px', borderRadius: '12px' }}>{s.status || 'Active'}</span>
                    </td>
                    <td style={{ padding: '14px 10px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <button onClick={() => setViewingSupplier(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} title="View"><Search size={16} /></button>
                      <button onClick={() => { setEditingSupplier(s); setShowModal(true); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)' }} title="Edit"><Edit size={16} /></button>
                      <button onClick={() => handleDelete(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }} title="Delete"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminSuppliers;
