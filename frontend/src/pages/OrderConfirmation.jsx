import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiShoppingBag, FiHome } from 'react-icons/fi';
import './OrderConfirmation.css';

export default function OrderConfirmation() {
  const { orderId } = useParams();

  return (
    <div className="confirmation-page">
      <div className="container">
        <motion.div
          className="confirmation-card"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
        >
          <motion.div
            className="success-icon"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
          >
            <FiCheckCircle />
          </motion.div>

          <h1>Order Placed Successfully!</h1>
          <p className="confirmation-text">
            Thank you for shopping with BIGG BOSS Mens Wear. 
            Your order has been confirmed and will be processed shortly.
          </p>

          <div className="order-id-display">
            <span className="order-label">Order ID</span>
            <span className="order-number">#{orderId}</span>
          </div>

          <div className="confirmation-actions">
            <Link to="/products" className="btn btn-primary">
              <FiShoppingBag /> Continue Shopping
            </Link>
            <Link to="/" className="btn btn-outline">
              <FiHome /> Back to Home
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
