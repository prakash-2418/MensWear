import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiShoppingBag, FiTrendingUp } from 'react-icons/fi';
import AOS from 'aos';
import API from '../services/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const { addToCart } = useCart();

  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || '';
  const trending = searchParams.get('trending') || '';

  const categories = ['all', 'Shirt', 'T-Shirt', 'Jeans', 'Pant', 'Kurta', 'Formal'];

  useEffect(() => {
    AOS.init({ duration: 600, once: true });
    loadProducts();
  }, [category, sort, trending]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'all') params.category = category;
      if (sort) params.sort = sort;
      if (trending) params.trending = trending;
      if (search) params.search = search;
      const res = await API.get('/products', { params });
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to load products:', err);
    }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (search) params.set('search', search);
    else params.delete('search');
    setSearchParams(params);
    loadProducts();
  };

  const setCategory = (cat) => {
    const params = new URLSearchParams(searchParams);
    if (cat === 'all') params.delete('category');
    else params.set('category', cat);
    params.delete('trending');
    setSearchParams(params);
  };

  const setSort = (s) => {
    const params = new URLSearchParams(searchParams);
    if (s) params.set('sort', s);
    else params.delete('sort');
    setSearchParams(params);
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#1a1a1a', color: '#fafafa', border: '1px solid rgba(212,168,83,0.3)' },
      iconTheme: { primary: '#d4a853', secondary: '#0a0a0a' }
    });
  };

  return (
    <div className="products-page">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title">
            {trending ? '🔥 Trending Collection' : category !== 'all' ? category + 's' : 'All Products'}
          </h1>
          <p className="page-subtitle">Discover premium men's fashion</p>
        </div>
      </div>

      <div className="container">
        <div className="products-toolbar">
          <form onSubmit={handleSearch} className="search-bar">
            <FiSearch />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <div className="filter-bar">
            <div className="category-tabs">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`tab ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat === 'all' ? 'All' : cat}
                </button>
              ))}
            </div>
            <select
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="">Sort By</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div className="no-products">
            <FiShoppingBag style={{ fontSize: '3rem', color: 'var(--grey-dark)' }} />
            <p>No products found</p>
          </div>
        ) : (
          <div className="products-grid" data-aos="fade-up">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                className="product-card"
                data-aos="fade-up"
                data-aos-delay={index * 50}
                whileHover={{ y: -8 }}
              >
                <Link to={`/product/${product.id}`}>
                  <div className="card-image">
                    {product.image_url ? (
                      <img src={`http://localhost:5000${product.image_url}`} alt={product.name} />
                    ) : (
                      <div className="card-no-image"><FiShoppingBag /></div>
                    )}
                    {product.trending ? (
                      <div className="card-badge">
                        <span className="badge badge-trending"><FiTrendingUp /> Trending</span>
                      </div>
                    ) : null}
                  </div>
                  <div className="card-body">
                    <p className="card-category">{product.category}</p>
                    <h3 className="card-name">{product.name}</h3>
                    <p className="card-price">₹{product.price.toLocaleString()}</p>
                  </div>
                </Link>
                <div className="card-hover-action">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={(e) => { e.preventDefault(); handleAddToCart(product); }}
                    style={{ width: '100%' }}
                  >
                    <FiShoppingBag /> Add to Cart
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
