import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiStar, FiTrendingUp, FiShoppingBag, FiAward } from 'react-icons/fi';
import AOS from 'aos';
import 'aos/dist/aos.css';
import API from '../services/api';
import { useCart } from '../context/CartContext';
import './Home.css';

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [products, setProducts] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    AOS.init({ duration: 800, once: true, offset: 100 });
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await API.get('/products');
      setProducts(res.data);
      setTrending(res.data.filter(p => p.trending));
    } catch (err) {
      console.error('Failed to load products:', err);
    }
  };

  const categories = [
    { name: 'Shirts', icon: '👔', param: 'Shirt' },
    { name: 'Jeans', icon: '👖', param: 'Jeans' },
    { name: 'T-Shirts', icon: '👕', param: 'T-Shirt' },
    { name: 'Kurtas', icon: '🥻', param: 'Kurta' },
    { name: 'Formal', icon: '🤵', param: 'Formal' },
    { name: 'Pants', icon: '👖', param: 'Pant' },
  ];

  const reviews = [
    { name: 'Rajesh K.', text: 'Amazing quality shirts! The fabric is premium and the fit is perfect. Best men\'s store in Batlagundu.', rating: 5 },
    { name: 'Suresh M.', text: 'Great collection of kurtas for functions. Got many compliments at my cousin\'s wedding!', rating: 5 },
    { name: 'Vijay P.', text: 'Love the trendy jeans and t-shirts. Very fashionable and affordable prices.', rating: 5 },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-particles">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="particle" style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }} />
          ))}
        </div>
        <div className="container hero-content">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="hero-badge">
              <FiAward /> Premium Menswear Collection
            </span>
            <h1 className="hero-title">
              Elevate Your <span className="gold-text">Style</span>
            </h1>
            <p className="hero-subtitle">
              Discover premium men's fashion at BIGG BOSS Mens Wear. 
              Trending styles, classic essentials, and modern fashion for the modern man.
            </p>
            <div className="hero-buttons">
              <Link to="/products" className="btn btn-primary btn-lg">
                Shop Now <FiArrowRight />
              </Link>
              <Link to="/products?trending=true" className="btn btn-outline btn-lg">
                Trending
              </Link>
            </div>
          </motion.div>
          <motion.div
            className="hero-stats"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="stat">
              <span className="stat-number">500+</span>
              <span className="stat-label">Products</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-number">5.0</span>
              <span className="stat-label">⭐ Rating</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-number">1000+</span>
              <span className="stat-label">Happy Customers</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trending Section */}
      <section className="section trending-section">
        <div className="container">
          <div data-aos="fade-up">
            <h2 className="section-title">🔥 Trending Now</h2>
            <p className="section-subtitle">The hottest picks from our collection</p>
          </div>
          <div className="trending-scroll">
            {trending.map((product, index) => (
              <motion.div
                key={product.id}
                className="product-card"
                data-aos="fade-up"
                data-aos-delay={index * 100}
                whileHover={{ y: -8 }}
              >
                <Link to={`/product/${product.id}`}>
                  <div className="card-image">
                    {product.image_url ? (
                      <img src={`http://localhost:5000${product.image_url}`} alt={product.name} />
                    ) : (
                      <div className="card-no-image">
                        <FiShoppingBag />
                      </div>
                    )}
                    <div className="card-badge">
                      <span className="badge badge-trending"><FiTrendingUp /> Trending</span>
                    </div>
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
                    onClick={(e) => { e.preventDefault(); addToCart(product); }}
                    style={{ width: '100%' }}
                  >
                    <FiShoppingBag /> Add to Cart
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="section-cta" data-aos="fade-up">
            <Link to="/products?trending=true" className="btn btn-outline">
              View All Trending <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section categories-section">
        <div className="container">
          <div data-aos="fade-up">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Find your perfect style</p>
          </div>
          <div className="categories-grid">
            {categories.map((cat, index) => (
              <Link
                to={`/products?category=${cat.param}`}
                key={cat.name}
                className="category-card"
                data-aos="fade-up"
                data-aos-delay={index * 80}
              >
                <span className="cat-icon">{cat.icon}</span>
                <span className="cat-name">{cat.name}</span>
                <FiArrowRight className="cat-arrow" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="section new-arrivals-section">
        <div className="container">
          <div data-aos="fade-up">
            <h2 className="section-title">New Arrivals</h2>
            <p className="section-subtitle">Fresh styles just dropped</p>
          </div>
          <div className="products-grid">
            {products.slice(0, 4).map((product, index) => (
              <motion.div
                key={product.id}
                className="product-card"
                data-aos="fade-up"
                data-aos-delay={index * 100}
                whileHover={{ y: -8 }}
              >
                <Link to={`/product/${product.id}`}>
                  <div className="card-image">
                    {product.image_url ? (
                      <img src={`http://localhost:5000${product.image_url}`} alt={product.name} />
                    ) : (
                      <div className="card-no-image">
                        <FiShoppingBag />
                      </div>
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
                    onClick={(e) => { e.preventDefault(); addToCart(product); }}
                    style={{ width: '100%' }}
                  >
                    <FiShoppingBag /> Add to Cart
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="section-cta" data-aos="fade-up">
            <Link to="/products" className="btn btn-outline">
              Shop All Products <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="section reviews-section">
        <div className="container">
          <div data-aos="fade-up">
            <h2 className="section-title">Customer Reviews</h2>
            <p className="section-subtitle">What our customers say</p>
          </div>
          <div className="reviews-grid">
            {reviews.map((review, index) => (
              <div key={index} className="review-card" data-aos="fade-up" data-aos-delay={index * 100}>
                <div className="review-stars">
                  {[...Array(review.rating)].map((_, i) => (
                    <FiStar key={i} className="star-filled" />
                  ))}
                </div>
                <p className="review-text">"{review.text}"</p>
                <p className="review-author">— {review.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
