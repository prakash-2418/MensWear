import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiShoppingBag, FiTrendingUp, FiArrowLeft, FiPlus, FiMinus, FiCheck } from 'react-icons/fi';
import API from '../services/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [imageZoom, setImageZoom] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/products/${id}`);
      setProduct(res.data);
      const sizes = res.data.size ? res.data.size.split(',') : ['M'];
      setSelectedSize(sizes[0]);
    } catch (err) {
      console.error('Failed to load product:', err);
    }
    setLoading(false);
  };

  const handleAddToCart = () => {
    addToCart(product, selectedSize, quantity);
    toast.success(`${product.name} added to cart!`, {
      style: { background: '#1a1a1a', color: '#fafafa', border: '1px solid rgba(212,168,83,0.3)' },
      iconTheme: { primary: '#d4a853', secondary: '#0a0a0a' }
    });
  };

  if (loading) return <div className="loading-spinner" style={{ paddingTop: '150px' }}><div className="spinner" /></div>;
  if (!product) return <div className="container" style={{ paddingTop: '150px', textAlign: 'center' }}><p>Product not found</p></div>;

  const sizes = product.size ? product.size.split(',') : ['M'];

  return (
    <div className="product-detail-page">
      <div className="container">
        <Link to="/products" className="back-link">
          <FiArrowLeft /> Back to Shop
        </Link>

        <div className="detail-grid">
          <motion.div
            className="detail-image-section"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div
              className={`detail-image ${imageZoom ? 'zoomed' : ''}`}
              onClick={() => setImageZoom(!imageZoom)}
            >
              {product.image_url ? (
                <img src={`http://localhost:5000${product.image_url}`} alt={product.name} />
              ) : (
                <div className="detail-no-image">
                  <FiShoppingBag />
                  <p>Product Image</p>
                </div>
              )}
              {product.trending ? (
                <span className="badge badge-trending detail-badge"><FiTrendingUp /> Trending</span>
              ) : null}
            </div>
          </motion.div>

          <motion.div
            className="detail-info"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <span className="detail-category">{product.category}</span>
            <h1 className="detail-name">{product.name}</h1>
            <p className="detail-price">₹{product.price.toLocaleString()}</p>

            {product.color && (
              <div className="detail-section">
                <label>Color</label>
                <span className="detail-color">{product.color}</span>
              </div>
            )}

            <div className="detail-section">
              <label>Size</label>
              <div className="size-options">
                {sizes.map(size => (
                  <button
                    key={size}
                    className={`size-btn ${selectedSize === size.trim() ? 'active' : ''}`}
                    onClick={() => setSelectedSize(size.trim())}
                  >
                    {size.trim()}
                  </button>
                ))}
              </div>
            </div>

            <div className="detail-section">
              <label>Quantity</label>
              <div className="quantity-control">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}><FiMinus /></button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)}><FiPlus /></button>
              </div>
            </div>

            <p className="detail-description">{product.description}</p>

            <div className="detail-meta">
              <span className={`stock-status ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
                {product.stock > 0 ? <><FiCheck /> In Stock ({product.stock})</> : 'Out of Stock'}
              </span>
            </div>

            <div className="detail-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                style={{ flex: 1 }}
              >
                <FiShoppingBag /> Add to Cart – ₹{(product.price * quantity).toLocaleString()}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
