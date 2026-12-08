import React, { useState, useEffect } from 'react';
import { MessageSquare, Star, CheckCircle, XCircle, Search, Reply, AlertTriangle, Pencil, Trash2 } from 'lucide-react';
import api from '../api';
import { useToast } from '../context/ToastContext';
import AdminModal from '../components/AdminModal';

function StarRating({ value }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={13} color={value >= i ? '#f59e0b' : '#d1d5db'} fill={value >= i ? '#f59e0b' : 'none'} />
      ))}
    </div>
  );
}

export default function AdminFeedback() {
  const { addToast } = useToast();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState(null);
  const [replyModal, setReplyModal] = useState(null);
  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      api.get('/feedback/'),
      api.get('/feedback/stats'),
    ]).then(([feedbackRes, statsRes]) => {
      setFeedbacks(feedbackRes.data || []);
      setStats(statsRes.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const handleReply = async (event) => {
    event.preventDefault();
    const reply = replyModal?.text?.trim();
    if (!reply) return;
    await api.put(`/feedback/${replyModal.feedbackId}/reply`, { reply });
    fetchAll();
    setReplyModal(null);
  };

  const filtered = feedbacks.filter(fb =>
    fb.product_name?.toLowerCase().includes(search.toLowerCase()) ||
    fb.user_name?.toLowerCase().includes(search.toLowerCase()) ||
    fb.message?.toLowerCase().includes(search.toLowerCase())
  );

 const openReplyModal = (fb) => {
  setReplyModal({ feedbackId: fb.id, customer: fb.user_name, text: fb.reply || '', isEdit: Boolean(fb.reply) });
};

const cancelReplyEdit = () => {
  setReplyModal(null);
};

const handleReplyDelete = async (id) => {
  const confirmed = window.confirm('Are you sure you want to delete this reply?');
  if (!confirmed) return;
  try {
    await api.put(`/feedback/${id}/reply`, { reply: '' });
    setReplyModal(null);
    fetchAll();
  } catch {
    addToast('Network error while deleting reply', 'error');
  }
};
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 className="text-title" style={{ fontSize: '26px', marginBottom: '6px' }}>Feedback Management</h1>
        <p className="text-subtitle" style={{ fontSize: '14px' }}>Review and respond to customer feedback</p>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
          {[
            { label: 'Total Reviews', value: stats.total, color: '#3b82f6' },
            { label: 'Avg Rating', value: `${stats.avg_rating} / 5.0`, color: '#f59e0b' },
            { label: 'Flagged', value: stats.flagged, color: '#ef4444' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card" style={{ padding: '20px' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>{label}</p>
              <p style={{ fontSize: '26px', fontWeight: '700', color }}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Search */}
      <div className="admin-filter-container" style={{ marginBottom: '16px' }}>
        <div className="admin-filter-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search feedbacks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Feedback Cards */}
      {loading ? (
        <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-light)' }}>Loading feedbacks...</p>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-light)' }}>
          <MessageSquare size={48} style={{ marginBottom: '12px', opacity: 0.3 }} />
          <p>No feedback found.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filtered.map(fb => (
            <div key={fb.id} className="card" style={{ padding: '20px', borderLeft: fb.offensive ? '4px solid #ef4444' : '4px solid transparent' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text-main)' }}>{fb.user_name}</span>
                    <span style={{ fontSize: '12px', backgroundColor: '#f3f4f6', padding: '2px 8px', borderRadius: '20px', color: 'var(--text-muted)' }}>{fb.product_name}</span>
                    {fb.offensive && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#ef4444', backgroundColor: '#fef2f2', padding: '2px 8px', borderRadius: '20px' }}>
                        <AlertTriangle size={11} /> Flagged
                      </span>
                    )}
                  </div>
                  <StarRating value={fb.rating} />
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-light)' }}>{fb.created_at ? new Date(fb.created_at).toLocaleDateString() : ''}</span>
                 
                </div>
              </div>

              <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '14px' }}>{fb.message}</p>

              {fb.reply && (
  <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '8px', marginBottom: '14px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
  <div>
    <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-primary)' }}>
      Your Reply
    </div>
    <div style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '2px' }}>
      {fb.replied_at ? new Date(fb.replied_at).toLocaleString() : ''}
    </div>
  </div>

  <div style={{ display: 'flex', gap: '8px' }}>
    <button
      type="button"
      onClick={() => openReplyModal(fb)}
      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
      title="Edit Reply"
    >
      <Pencil size={15} />
    </button>

    <button
      type="button"
      onClick={() => handleReplyDelete(fb.id)}
      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
      title="Delete Reply"
    >
      <Trash2 size={15} />
    </button>
  </div>
</div>

    <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
      {fb.reply}
    </p>
  </div>
)}

              {!fb.reply && (
                <button type="button" onClick={() => openReplyModal(fb)} className="btn btn-primary" style={{ padding: '9px 14px', gap: '5px', borderRadius: '7px' }}>
                  <Reply size={14} /> Write Reply
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {replyModal && (
        <AdminModal
          onClose={cancelReplyEdit}
          title={replyModal.isEdit ? 'Edit Reply' : 'Reply to Feedback'}
          subtitle={`Responding to ${replyModal.customer || 'customer'}`}
          icon={<Reply size={20} />}
          size="sm"
        >
          <form onSubmit={handleReply} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <textarea
              className="input-field"
              rows="6"
              required
              autoFocus
              placeholder="Write your response..."
              value={replyModal.text}
              onChange={(event) => setReplyModal({...replyModal, text: event.target.value})}
              style={{ resize: 'vertical', minHeight: '130px' }}
            />
            <div className="admin-modal-actions">
              <button type="button" onClick={cancelReplyEdit} className="btn btn-secondary" style={{ padding: '10px 18px' }}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ padding: '10px 18px' }}>{replyModal.isEdit ? 'Save Reply' : 'Send Reply'}</button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
