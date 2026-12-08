import React, { useState, useEffect } from 'react';
import api from '../api';
import { Mail, Phone, Calendar, Search } from 'lucide-react';

export default function AdminContact() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await api.get('/contact/admin');
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = messages.filter(m => 
    (m.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (m.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-content-card">
      <div className="admin-header-row">
        <div>
          <h2>Contact Messages</h2>
          <p>Messages submitted through the Contact Us form.</p>
        </div>
        <div className="admin-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-data-container">
        {loading ? (
          <div className="admin-loading">Loading messages...</div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">No messages found.</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(msg => (
                <tr key={msg.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} style={{ color: '#9ca3af' }} />
                      <span>{new Date(msg.created_at).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td><strong>{msg.name || 'Anonymous'}</strong></td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Mail size={12} /> {msg.email}</span>
                      {msg.phone && <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280' }}><Phone size={12} /> {msg.phone}</span>}
                    </div>
                  </td>
                  <td style={{ maxWidth: '400px', whiteSpace: 'normal', lineHeight: '1.5' }}>
                    {msg.comment}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
