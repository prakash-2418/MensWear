import { FiMapPin, FiPhone, FiInstagram, FiHeart } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="footer-logo">
              <span className="logo-text">BIGG BOSS</span>
              <span className="logo-sub">MENS WEAR</span>
            </div>
            <p className="footer-desc">
              Premium men's fashion store in Batlagundu. Discover trending styles, 
              classic essentials, and modern fashion.
            </p>
            <div className="footer-rating">⭐⭐⭐⭐⭐ 5.0 Rating</div>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/products">All Products</Link>
            <Link to="/products?category=Shirt">Shirts</Link>
            <Link to="/products?category=Jeans">Jeans</Link>
            <Link to="/products?category=Kurta">Kurtas</Link>
          </div>

          <div className="footer-col">
            <h4>Categories</h4>
            <Link to="/products?category=T-Shirt">T-Shirts</Link>
            <Link to="/products?category=Pant">Pants</Link>
            <Link to="/products?category=Formal">Formal Wear</Link>
            <Link to="/products?trending=true">Trending</Link>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <p className="contact-item">
              <FiMapPin />
              <span>Kaliamman Kovil Street, Batlagundu Rd, NML Complex, Batlagundu, Tamil Nadu 624202</span>
            </p>
            <p className="contact-item">
              <FiPhone />
              <span>Call for inquiries</span>
            </p>
            <p className="contact-item">
              <FiInstagram />
              <span>Follow us on Instagram</span>
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} BIGG BOSS Mens Wear. Made with <FiHeart className="heart" /> in Batlagundu</p>
        </div>
      </div>
    </footer>
  );
}
