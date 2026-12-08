import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Apple,
  ArrowRight,
  BadgePercent,
  Beef,
  Candy,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Cookie,
  CookingPot,
  CupSoda,
  GlassWater,
  Milk,
  Minus,
  Plus,
  Pause,
  Play,
  Salad,
  Sandwich,
  Search,
  ShieldCheck,
  ShoppingCart,
  SprayCan,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api from '../api';
import './Home.css';

const CATEGORY_ICON_MAP = {
  general: { icon: ShoppingCart, color: '#e8f3ee' },
  biscuit: { icon: Cookie, color: '#ffe7df' },
  milk: { icon: Milk, color: '#fff7d9' },
  fruits: { icon: Apple, color: '#fff0e4' },
  vegetables: { icon: Salad, color: '#e5f7e4' },
  dairy: { icon: GlassWater, color: '#fff7d9' },
  savory: { icon: Sandwich, color: '#fff0d7' },
  meats: { icon: Beef, color: '#ffe5e0' },
  household: { icon: SprayCan, color: '#e8f3ee' },
  drinks: { icon: CupSoda, color: '#e2f5ff' },
  chocolate: { icon: Candy, color: '#f4e8df' },
  rice: { icon: CookingPot, color: '#f5efdc' },
};

function getCategoryPresentation(name) {
  const categoryKey = String(name || '').trim().toLowerCase();
  return CATEGORY_ICON_MAP[categoryKey] || CATEGORY_ICON_MAP.general;
}

function CategorySymbol({ icon: Icon }) {
  return <Icon size={38} strokeWidth={1.9} aria-hidden="true" />;
}

const PROMO_SLIDES = [
  {
    kicker: 'Everyday freshness, delivered',
    offer: 'Fresh produce',
    title: 'Your neighbourhood grocery store, now at your fingertips.',
    description: 'Shop trusted essentials, pantry favourites and fresh picks with delivery or convenient store pickup.',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1400&q=88',
    imageAlt: 'Colourful fresh vegetables prepared for a healthy meal',
    badge: 'Freshness guaranteed',
    detail: 'Quality-checked produce selected for every order.',
    primaryLabel: 'Shop groceries',
    primaryTarget: '#all-products',
    accent: '#f39726',
  },
  {
    kicker: 'FreshCart weekly offer',
    offer: 'Save up to 15%',
    title: 'Better value on the essentials you buy every week.',
    description: 'Explore popular pantry products and family favourites at smart FreshCart prices while stocks last.',
    image: 'https://images.unsplash.com/photo-1601599561213-832382fd07ba?auto=format&fit=crop&w=1400&q=88',
    imageAlt: 'A well-stocked modern grocery store aisle',
    badge: 'Weekly savings',
    detail: 'Limited-time prices on selected everyday essentials.',
    primaryLabel: 'See best sellers',
    primaryTarget: '#best-sellers',
    accent: '#2e9442',
  },
  {
    kicker: 'Delivery or easy pickup',
    offer: 'Shop your way',
    title: 'Fill your cart now. Choose fulfilment at checkout.',
    description: 'Order from home, select a convenient delivery option, or prepare your groceries for store pickup.',
    image: 'https://images.unsplash.com/photo-1607349913338-fca6f7fc42d0?auto=format&fit=crop&w=1400&q=88',
    imageAlt: 'Grocery products ready for convenient shopping',
    badge: 'Flexible fulfilment',
    detail: 'Delivery and store pickup options built around your day.',
    primaryLabel: 'Start shopping',
    primaryTarget: '#all-products',
    accent: '#347ca8',
  },
];

function classifyProduct(item) {
  return item.category || item.categories?.[0] || 'Uncategorized';
}

function getProductCategories(item) {
  if (Array.isArray(item.categories) && item.categories.length > 0) return item.categories;
  return item.category ? [item.category] : [];
}

function imageFallback(name) {
  return `https://placehold.co/520x420/f4f7f1/28752e?text=${encodeURIComponent(name || 'FreshCart')}`;
}

function ProductCard({ item, quantity, onChangeQty, onAddToCart, onView, compact = false, bare = false }) {
  const rating = Number(item.average_rating || 0);
  const outOfStock = Number(item.available_qty || 0) <= 0;

  return (
    <article className={`retail-product-card ${compact ? 'retail-product-card--compact' : ''} ${bare ? 'retail-product-card--bare' : ''}`}>
      <button className="retail-product-image" onClick={onView} aria-label={`View ${item.product_name}`}>
        <img
          src={item.image || imageFallback(item.product_name)}
          alt={item.product_name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = imageFallback(item.product_name);
          }}
        />
        <span className="retail-product-category">{classifyProduct(item)}</span>
      </button>

      <div className="retail-product-content">
        <div className="retail-product-cart-row">
          <button
            className="retail-add-button"
            onClick={onAddToCart}
            disabled={outOfStock}
          >
            <Plus size={17} strokeWidth={3} />
            {outOfStock ? 'Out of stock' : 'Add'}
          </button>
          {!compact && (
            <div className="retail-quantity" aria-label="Quantity selector">
              <button onClick={() => onChangeQty(-1)} disabled={quantity <= 1} aria-label="Decrease quantity">
                <Minus size={13} />
              </button>
              <span>{quantity}</span>
              <button
                onClick={() => onChangeQty(1)}
                disabled={quantity >= item.available_qty || outOfStock}
                aria-label="Increase quantity"
              >
                <Plus size={13} />
              </button>
            </div>
          )}
        </div>

        <div className="retail-product-price">
          Rs. {Number(item.price || 0).toFixed(2)}
          <span> / {item.unit || 'unit'}</span>
        </div>
        <button className="retail-product-name" onClick={onView}>{item.product_name}</button>
        <div className="retail-product-meta">
          <span>{rating > 0 ? `★ ${rating.toFixed(1)}` : 'Freshly stocked'}</span>
          <span>{item.available_qty} available</span>
        </div>
      </div>
    </article>
  );
}

function ProductSkeleton({ compact = false }) {
  return (
    <div className={`retail-product-card retail-skeleton ${compact ? 'retail-product-card--compact' : ''}`}>
      <div className="retail-skeleton-image" />
      <div className="retail-skeleton-line retail-skeleton-line--short" />
      <div className="retail-skeleton-line" />
      <div className="retail-skeleton-line" />
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, controls }) {
  return (
    <div className="retail-section-heading">
      <div>
        {eyebrow && <span className="retail-eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {controls}
    </div>
  );
}

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();
  const [storeItems, setStoreItems] = useState([]);
  const [storeCategories, setStoreCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quantities, setQuantities] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [maxPriceLimit, setMaxPriceLimit] = useState(10000);
  const [currentPriceFilter, setCurrentPriceFilter] = useState(10000);
  const [visibleCount, setVisibleCount] = useState(20);
  const [activePromo, setActivePromo] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const bestSellerRail = useRef(null);
  const observer = useRef(null);

  const querySearch = useMemo(
    () => new URLSearchParams(location.search).get('q') || '',
    [location.search],
  );

  useEffect(() => {
    setSearchTerm(querySearch);
  }, [querySearch]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.get('/inventory/storefront'),
      api.get('/inventory/categories'),
    ])
      .then(([itemsResult, categoriesResult]) => {
        if (!active) return;
        const items = itemsResult.status === 'fulfilled' && Array.isArray(itemsResult.value.data)
          ? itemsResult.value.data
          : [];
        const categories = categoriesResult.status === 'fulfilled' && Array.isArray(categoriesResult.value.data)
          ? categoriesResult.value.data
          : [];

        setStoreItems(items);
        setStoreCategories(categories.map((category) => ({
          ...category,
          ...getCategoryPresentation(category.name),
        })));

        if (items.length > 0) {
          const maximum = Math.ceil(Math.max(...items.map((item) => Number(item.price || 0))));
          setMaxPriceLimit(maximum);
          setCurrentPriceFilter(maximum);
        }
      })
      .catch(() => {
        if (active) {
          setStoreItems([]);
          setStoreCategories([]);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setVisibleCount(20);
  }, [searchTerm, selectedCategory, currentPriceFilter]);

  useEffect(() => {
    if (heroPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setActivePromo((current) => (current + 1) % PROMO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  const lastElementRef = useCallback((node) => {
    if (isLoading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) setVisibleCount((count) => count + 20);
    });
    if (node) observer.current.observe(node);
  }, [isLoading]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    storeItems.forEach((item) => {
      getProductCategories(item).forEach((category) => {
        counts[category] = (counts[category] || 0) + 1;
      });
    });
    return counts;
  }, [storeItems]);

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return storeItems.filter((item) => {
      const itemCategories = getProductCategories(item);
      const searchable = `${item.product_name || ''} ${itemCategories.join(' ')} ${item.keywords || ''}`.toLowerCase();
      const categoryMatches = selectedCategory === 'All' || itemCategories.includes(selectedCategory);
      return searchable.includes(term) && categoryMatches && Number(item.price || 0) <= currentPriceFilter;
    });
  }, [currentPriceFilter, searchTerm, selectedCategory, storeItems]);

  const bestSellers = useMemo(() => (
    [...storeItems]
      .sort((left, right) => (
        Number(right.average_rating || 0) - Number(left.average_rating || 0)
        || Number(right.available_qty || 0) - Number(left.available_qty || 0)
      ))
      .slice(0, 10)
  ), [storeItems]);

  const featuredProducts = useMemo(() => storeItems.slice(10, 14), [storeItems]);
  const categoryShowcase = useMemo(() => (
    storeCategories.map((category) => ({
      ...category,
      product: storeItems.find((item) => getProductCategories(item).includes(category.name)),
    }))
  ), [storeCategories, storeItems]);
  const currentPromo = PROMO_SLIDES[activePromo];

  const changeQuantity = (item, delta) => {
    setQuantities((current) => {
      const key = item.group_key;
      const quantity = current[key] || 1;
      const next = quantity + delta;
      if (next < 1 || next > item.available_qty) return current;
      return { ...current, [key]: next };
    });
  };

  const viewItem = (item) => {
    navigate(`/product/${item.primary_batch_id}`, { state: item });
  };

  const addToCart = async (item) => {
    if (!localStorage.getItem('token')) {
      addToast('Sign in to add products to your cart.', 'info');
      navigate('/login');
      return;
    }

    const quantity = quantities[item.group_key] || 1;
    try {
      await api.post('/cart/add', {
        batch_id: item.primary_batch_id,
        quantity,
      });
      addToast(`${quantity} × ${item.product_name} added to your cart.`, 'success');
      setQuantities((current) => ({ ...current, [item.group_key]: 1 }));
    } catch (error) {
      addToast(error.response?.data?.detail || 'Could not add this product to the cart.', 'error');
    }
  };

  const chooseCategory = (category) => {
    setSelectedCategory(category);
    document.getElementById('all-products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollBestSellers = (direction) => {
    bestSellerRail.current?.scrollBy({ left: direction * 520, behavior: 'smooth' });
  };

  const changePromo = (direction) => {
    setActivePromo((current) => (
      (current + direction + PROMO_SLIDES.length) % PROMO_SLIDES.length
    ));
  };

  return (
    <div className="retail-home">
      <section
        className="retail-hero"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        onFocusCapture={() => setHeroPaused(true)}
        onBlurCapture={() => setHeroPaused(false)}
      >
        <div className="retail-hero-main" style={{ '--hero-accent': currentPromo.accent }}>
          <div className="retail-hero-copy" aria-live="polite">
            <span className="retail-hero-kicker"><Sparkles size={15} /> {currentPromo.kicker}</span>
            <span className="retail-hero-offer">{currentPromo.offer}</span>
            <h1>{currentPromo.title}</h1>
            <p>{currentPromo.description}</p>
            <div className="retail-hero-actions">
              <a href={currentPromo.primaryTarget} className="retail-hero-primary">
                {currentPromo.primaryLabel} <ArrowRight size={17} />
              </a>
              <a href="#categories" className="retail-hero-secondary">Browse categories</a>
            </div>
            <div className="retail-hero-notes">
              <span><ShieldCheck size={16} /> Quality checked</span>
              <span><Clock3 size={16} /> Ready when you are</span>
            </div>
          </div>
          <div className="retail-hero-visual">
            <div
              key={activePromo}
              className="retail-hero-produce"
              role="img"
              aria-label={currentPromo.imageAlt}
              style={{ backgroundImage: `linear-gradient(90deg, var(--hero-accent) 0%, color-mix(in srgb, var(--hero-accent) 35%, transparent) 30%, transparent 100%), url("${currentPromo.image}")` }}
            />
            <div className="retail-hero-detail">
              <strong>{currentPromo.badge}</strong>
              <span>{currentPromo.detail}</span>
            </div>
            <button className="retail-carousel-arrow retail-carousel-arrow--left" onClick={() => changePromo(-1)} aria-label="Previous promotion">
              <ChevronLeft size={21} />
            </button>
            <button className="retail-carousel-arrow retail-carousel-arrow--right" onClick={() => changePromo(1)} aria-label="Next promotion">
              <ChevronRight size={21} />
            </button>
            <div className="retail-carousel-thumbnails" aria-label="Choose a promotion">
              {PROMO_SLIDES.map((slide, index) => (
                <button
                  key={slide.badge}
                  className={index === activePromo ? 'is-active' : ''}
                  onClick={() => setActivePromo(index)}
                  aria-label={`Show promotion ${index + 1}: ${slide.badge}`}
                  aria-current={index === activePromo ? 'true' : undefined}
                >
                  <img src={slide.image} alt="" />
                  <span>{slide.badge}</span>
                </button>
              ))}
              <button
                className="retail-carousel-pause"
                onClick={() => setHeroPaused((paused) => !paused)}
                aria-label={heroPaused ? 'Resume promotional carousel' : 'Pause promotional carousel'}
              >
                {heroPaused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            </div>
          </div>

          <div className="retail-hero-side">
            <div className="retail-deal-card">
              <span><BadgePercent size={17} /> Weekly picks</span>
              <h2>Save more on pantry essentials.</h2>
              <p>Smart prices on the products your family uses every day.</p>
              <a href="#best-sellers">See popular picks <ArrowRight size={15} /></a>
            </div>
            <div className="retail-pickup-card">
              <Truck size={27} />
              <div>
                <strong>Delivery or pickup</strong>
                <span>Choose what works for your day.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="retail-section retail-category-section" id="categories">
        <SectionHeading
          eyebrow="Explore the store"
          title="Shop by category"
          description="Find everyday favourites faster."
        />
        <div className="retail-category-grid">
          {storeCategories.map((category) => (
            <button
              key={category.name}
              className={`retail-category-card ${selectedCategory === category.name ? 'is-selected' : ''}`}
              onClick={() => chooseCategory(category.name)}
            >
              <span className="retail-category-icon" style={{ background: category.color }}>
                <CategorySymbol icon={category.icon} />
              </span>
              <strong>{category.name}</strong>
              <small>{categoryCounts[category.name] || 0} products</small>
            </button>
          ))}
        </div>
      </section>

      <section className="retail-section retail-best-sellers" id="best-sellers">
        <SectionHeading
          eyebrow="Customer favourites"
          title="Best sellers"
          description="Popular products from the FreshCart shelves."
          controls={(
            <div className="retail-rail-controls">
              <button onClick={() => scrollBestSellers(-1)} aria-label="Previous best sellers"><ChevronLeft size={20} /></button>
              <button onClick={() => scrollBestSellers(1)} aria-label="Next best sellers"><ChevronRight size={20} /></button>
            </div>
          )}
        />
        <div className="retail-product-rail" ref={bestSellerRail}>
          {isLoading
            ? Array.from({ length: 6 }).map((_, index) => <ProductSkeleton key={index} compact />)
            : bestSellers.map((item) => (
              <ProductCard
                key={`best-${item.group_key}`}
                item={item}
                compact
                bare
                quantity={quantities[item.group_key] || 1}
                onChangeQty={(delta) => changeQuantity(item, delta)}
                onAddToCart={() => addToCart(item)}
                onView={() => viewItem(item)}
              />
            ))}
        </div>
      </section>

      <section className="retail-feature">
        <div className="retail-feature-banner">
          <span>FreshCart essentials</span>
          <h2>Pick it. Add it.<br />We’ll handle the rest.</h2>
          <p>Simple shopping, reliable stock and convenient fulfilment in one place.</p>
          <a href="#all-products">Shop now <ArrowRight size={17} /></a>
        </div>
        <div className="retail-feature-products">
          {isLoading
            ? Array.from({ length: 4 }).map((_, index) => <ProductSkeleton key={index} compact />)
            : featuredProducts.map((item) => (
              <ProductCard
                key={`feature-${item.group_key}`}
                item={item}
                compact
                quantity={quantities[item.group_key] || 1}
                onChangeQty={(delta) => changeQuantity(item, delta)}
                onAddToCart={() => addToCart(item)}
                onView={() => viewItem(item)}
              />
            ))}
        </div>
      </section>

      <section className="retail-section retail-catalogue" id="all-products">
        <SectionHeading
          eyebrow="The full catalogue"
          title={selectedCategory === 'All' ? 'All groceries' : selectedCategory}
          description={`${filteredItems.length} products ready to browse.`}
          controls={selectedCategory !== 'All' && (
            <button className="retail-clear-filter" onClick={() => setSelectedCategory('All')}>
              Clear category
            </button>
          )}
        />

        <div className="retail-filter-bar">
          <label className="retail-local-search">
            <Search size={18} />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search within the catalogue"
            />
          </label>
          <div className="retail-price-filter">
            <span>Up to <strong>Rs. {currentPriceFilter.toLocaleString()}</strong></span>
            <input
              type="range"
              min="0"
              max={maxPriceLimit}
              value={currentPriceFilter}
              onChange={(event) => setCurrentPriceFilter(Number(event.target.value))}
              aria-label="Maximum price"
            />
          </div>
          <div className="retail-filter-chips">
            <button className={selectedCategory === 'All' ? 'is-active' : ''} onClick={() => setSelectedCategory('All')}>All</button>
            {storeCategories.map((category) => (
              <button
                key={category.name}
                className={selectedCategory === category.name ? 'is-active' : ''}
                onClick={() => setSelectedCategory(category.name)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="retail-product-grid">
            {Array.from({ length: 8 }).map((_, index) => <ProductSkeleton key={index} />)}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="retail-empty-state">
            <Search size={40} />
            <h3>No products match those filters.</h3>
            <p>Try another search or reset the category and price.</p>
            <button onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
              setCurrentPriceFilter(maxPriceLimit);
            }}>Reset filters</button>
          </div>
        ) : (
          <div className="retail-product-grid">
            {filteredItems.slice(0, visibleCount).map((item, index) => {
              const lastVisible = index === Math.min(visibleCount, filteredItems.length) - 1;
              return (
                <div key={item.group_key} ref={lastVisible ? lastElementRef : null}>
                  <ProductCard
                    item={item}
                    bare
                    quantity={quantities[item.group_key] || 1}
                    onChangeQty={(delta) => changeQuantity(item, delta)}
                    onAddToCart={() => addToCart(item)}
                    onView={() => viewItem(item)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="retail-bottom-categories" aria-labelledby="bottom-categories-title">
        <h2 id="bottom-categories-title">Shop by category</h2>
        <div className="retail-bottom-category-grid">
          {categoryShowcase.map((category) => (
            <button
              key={`bottom-${category.name}`}
              className="retail-bottom-category"
              onClick={() => chooseCategory(category.name)}
            >
              <span className="retail-bottom-category-image">
                <img
                  src={category.product?.image || imageFallback(category.name)}
                  alt=""
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = imageFallback(category.name);
                  }}
                />
              </span>
              <strong>{category.name}</strong>
            </button>
          ))}
        </div>
      </section>

    </div>
  );
}

export default Home;
