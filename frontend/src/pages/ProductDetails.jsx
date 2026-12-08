import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { ChevronRight, Loader2, MessageSquare, Minus, Plus, Share2, ShoppingCart, Star } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../api';
import './ProductDetails.css';

function StarRating({ value }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={14}
          color={value >= i ? '#f59e0b' : '#d1d5db'}
          fill={value >= i ? '#f59e0b' : 'none'}
        />
      ))}
    </div>
  );
}

function ProductDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams(); // /product/:id
  const { addToast } = useToast();

  const [item, setItem] = useState(location.state || null);
  const [loadingProduct, setLoadingProduct] = useState(!location.state);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);

  // If navigated directly to /product/:id without state, fetch the product
  useEffect(() => {
    if (!location.state && id) {
      setLoadingProduct(true);
      api.get('/inventory/storefront')
        .then(r => r.data)
        .then(products => {
          // storefront items use `group_key` as the product id
          const found = products.find(p => String(p.group_key) === String(id) || String(p.id) === String(id));
          if (found) {
            setItem(found);
          } else {
            // Not in storefront — try full products endpoint
            return api.get('/inventory/products')
              .then(r => r.data)
              .then(all => {
                const allFound = all.find(p => String(p.id) === String(id));
                if (allFound) setItem({
                  id: allFound.id,
                  group_key: allFound.id,
                  product_name: allFound.product_name,
                  category: allFound.category_name,
                  keywords: allFound.keywords || '',
                  price: allFound.retail_price,
                  unit: allFound.unit_of_measure,
                  image: allFound.image_url || 'https://via.placeholder.com/300',
                  available_qty: allFound.current_quantity,
                  primary_batch_id: null,
                });
              });
          }
        })
        .catch(err => console.error('Could not load product', err))
        .finally(() => setLoadingProduct(false));
    }
  }, [id, location.state]);

  // Fetch reviews once we have the product id
  useEffect(() => {
    const productId = item?.group_key || item?.id;
    if (productId) {
      setLoadingReviews(true);
      api.get(`/inventory/products/${productId}/feedbacks`)
        .then(r => r.data)
        .then(data => setReviews(Array.isArray(data) ? data : []))
        .catch(err => console.error('Could not fetch reviews', err))
        .finally(() => setLoadingReviews(false));
    }
  }, [item]);

  // Fetch same-category products once item is known
  useEffect(() => {
    const productId = item?.group_key || item?.id;
    const category = item?.category;
    if (productId && category) {
      setLoadingSimilar(true);
      api.get(`/inventory/storefront/by-category`, {
        params: { category, exclude_id: productId, limit: 5 }
      })
        .then(r => setSimilarProducts(Array.isArray(r.data) ? r.data : []))
        .catch(() => setSimilarProducts([]))
        .finally(() => setLoadingSimilar(false));
    }
  }, [item]);

  const handleAddToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      addToast('Please log in to add items to your cart!', 'error');
      navigate('/login');
      return;
    }
    if (!item.primary_batch_id) {
      addToast('This product is out of stock or unavailable for online purchase.', 'error');
      return;
    }
    try {
      const response = await api.post('/cart/add', {
        batch_id: item.primary_batch_id,
        quantity: quantity
      });
      if (response.status < 300) {
        addToast(`Added ${quantity} × ${item.product_name} to cart! 🐲`, 'success');
        setQuantity(1); // Reset quantity selector
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      const errDetail = error.response?.data?.detail || 'Unknown error';
      addToast('Could not add to cart: ' + errDetail, 'error');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.product_name,
          text: `Check out ${item.product_name} for just Rs. ${item.price} at our store!`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      addToast('Product link copied to clipboard!', 'success');
    }
  };

  if (loadingProduct) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <Loader2 size={40} style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite', marginBottom: '16px' }} />
        <p style={{ color: 'var(--text-muted)' }}>Loading product...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Product not found.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary">Back to Store</button>
      </div>
    );
  }

  const keywordList = item.keywords ? item.keywords.split(',').map(k => k.trim()) : [];
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <div className="product-detail-page">
      <nav className="product-detail-breadcrumb" aria-label="Breadcrumb">
        <button onClick={() => navigate('/')}>Home</button>
        <ChevronRight size={15} />
        <button onClick={() => navigate(`/?q=${encodeURIComponent(item.category || '')}#all-products`)}>
          {item.category || 'Products'}
        </button>
        <ChevronRight size={15} />
        <span>{item.product_name}</span>
      </nav>

      <section className="product-detail-hero">
        <div className="product-detail-image">
          <img
            src={item.image || item.image_url || 'https://via.placeholder.com/300'}
            alt={item.product_name}
          />
        </div>

        <div className="product-detail-copy">
          <span className="product-detail-category">{item.category}</span>
          <h1>{item.product_name}</h1>

          {avgRating && (
            <div className="product-detail-rating">
              <StarRating value={Math.round(Number(avgRating))} />
              <span>{avgRating} ({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
            </div>
          )}

          <p className="product-detail-price">
            Rs. {Number(item.price).toFixed(2)}
            <span> / {item.unit}</span>
          </p>

          <p className="product-detail-description">
            {item.description || item.product_description
              ? (item.description || item.product_description)
              : `High-quality ${item.product_name} sourced from our trusted suppliers.`}
            {' '}<span>
              Currently, we have <strong>{item.available_qty} {item.unit}</strong> in stock ready for delivery or pickup.
            </span>
          </p>

          {keywordList.length > 0 && (
            <div className="product-detail-keywords">
              {keywordList.map((kw, i) => <span key={i}>{kw}</span>)}
            </div>
          )}

          <div className="product-detail-actions">
            <div className="product-detail-quantity">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span>{quantity}</span>
              <button
                onClick={() => setQuantity(q => Math.min(item.available_qty || 99, q + 1))}
                disabled={quantity >= item.available_qty || item.available_qty <= 0}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>

            <button onClick={handleAddToCart} className="product-detail-add">
              <ShoppingCart size={18} /> Add to Cart
            </button>
          </div>

          <div className="product-detail-share">
            <span>Share</span>
            <button onClick={handleShare} title="Share this product" aria-label="Share this product">
              <Share2 size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <div className="product-detail-reviews" style={{ marginTop: '40px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={20} color="var(--color-primary)" /> Customer Reviews
          {reviews.length > 0 && <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: '400' }}>({reviews.length})</span>}
        </h3>

        {loadingReviews ? (
          <p style={{ color: 'var(--text-light)' }}>Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <div className="card" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-light)' }}>
            <p>No reviews yet for this product. Be the first to review!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {reviews.map(r => (
              <div key={r.id} className="card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>
                      {r.user_name || r.user?.name || `Customer`}
                    </span>
                    <StarRating value={r.rating} />
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                    {r.created_at ? new Date(r.created_at).toLocaleDateString() : ''}
                  </span>
                </div>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.5', filter: r.offensive ? 'blur(4px)' : 'none', userSelect: r.offensive ? 'none' : 'text' }} > {r.message} </p>
                {r.reply && (
                  <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '8px', marginTop: '12px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-primary)', marginBottom: '6px' }}>Store Reply</div>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>{r.reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* You Might Also Like */}
      {(loadingSimilar || similarProducts.length > 0) && (
        <div style={{ marginTop: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <span style={{ fontSize: '20px' }}>✨</span>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>
              You Might Also Like
            </h3>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', background: '#f3f4f6', padding: '2px 8px', borderRadius: '999px' }}>
              {item.category}
            </span>
          </div>

          {loadingSimilar ? (
            <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
              {[...Array(5)].map((_, i) => (
                <div key={i} style={{ minWidth: '170px', height: '220px', borderRadius: '12px', background: 'linear-gradient(90deg,#f3f4f6 25%,#e9eaec 50%,#f3f4f6 75%)', backgroundSize: '200% 100%', flexShrink: 0 }} />
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'thin' }}>
              {similarProducts.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => navigate(`/product/${p.group_key}`, { state: p })}
                  style={{
                    minWidth: '170px', maxWidth: '170px', flexShrink: 0,
                    borderRadius: '12px', border: '1px solid var(--border-light)',
                    padding: '16px 14px', background: 'white', cursor: 'pointer',
                    transition: 'all 0.18s ease', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = 'var(--color-primary)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)'; e.currentTarget.style.borderColor = 'var(--border-light)'; }}
                >
                  <img
                    src={p.image || ''}
                    alt={p.product_name}
                    onError={e => { e.target.onerror = null; e.target.style.display = 'none'; }}
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '10px', margin: '0 auto 12px', display: 'block' }}
                  />
                  <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)', textAlign: 'center', lineHeight: '1.3', marginBottom: '6px' }}>
                    {p.product_name.length > 30 ? p.product_name.slice(0, 28) + '…' : p.product_name}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-primary)', fontWeight: '700', textAlign: 'center' }}>
                    Rs. {Number(p.price).toFixed(2)}
                  </div>
                  {p.average_rating > 0 && (
                    <div style={{ fontSize: '11px', color: '#f59e0b', textAlign: 'center', marginTop: '4px' }}>
                      {'★'.repeat(Math.round(p.average_rating))} {p.average_rating.toFixed(1)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductDetails;
