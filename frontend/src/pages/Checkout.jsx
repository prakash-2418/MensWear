import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiLock, FiCreditCard, FiMessageCircle } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import API from '../services/api';
import toast from 'react-hot-toast';
import './Checkout.css';

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    address: ''
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!form.customer_name || !form.phone || !form.address) {
      toast.error('Please fill all fields');
      return;
    }
    if (cartItems.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    setLoading(true);

    try {
      // Create Razorpay order
      const orderRes = await API.post('/orders/create-razorpay-order', {
        amount: cartTotal
      });

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Failed to load payment gateway');
        setLoading(false);
        return;
      }

      const options = {
        key: 'rzp_test_xxxxxxxxxxxxx', // Replace with your Razorpay Key ID
        amount: orderRes.data.amount,
        currency: 'INR',
        name: 'BIGG BOSS Mens Wear',
        description: 'Fashion Purchase',
        order_id: orderRes.data.id,
        handler: async function (response) {
          try {
            // Verify payment
            await API.post('/orders/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            // Place order
            const orderData = {
              ...form,
              total_amount: cartTotal,
              payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              items: cartItems.map(item => ({
                product_id: item.id,
                quantity: item.quantity,
                price: item.price,
                size: item.selectedSize
              }))
            };

            const placeRes = await API.post('/orders', orderData);
            clearCart();
            navigate(`/order-confirmation/${placeRes.data.order_id}`);
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: form.customer_name,
          contact: form.phone
        },
        theme: {
          color: '#d4a853'
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error('Payment error:', err);
      toast.error('Failed to initiate payment. Placing order directly.');
      
      // Fallback: Place order without payment
      try {
        const orderData = {
          ...form,
          total_amount: cartTotal,
          payment_id: 'DIRECT_' + Date.now(),
          razorpay_order_id: '',
          items: cartItems.map(item => ({
            product_id: item.id,
            quantity: item.quantity,
            price: item.price,
            size: item.selectedSize
          }))
        };

        const placeRes = await API.post('/orders', orderData);
        clearCart();
        navigate(`/order-confirmation/${placeRes.data.order_id}`);
      } catch (orderErr) {
        toast.error('Failed to place order');
      }
    }

    setLoading(false);
  };

  const handleWhatsAppOrder = async () => {
    if (!form.customer_name || !form.phone || !form.address) {
      toast.error('Please fill all fields');
      return;
    }
    if (cartItems.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    // Build WhatsApp message
    let message = `🛍️ *New Order – BIGG BOSS Mens Wear*\n\n`;
    message += `👤 *Customer:* ${form.customer_name}\n`;
    message += `📱 *Phone:* ${form.phone}\n`;
    message += `📍 *Address:* ${form.address}\n\n`;
    message += `🧾 *Order Items:*\n`;
    message += `─────────────────\n`;
    cartItems.forEach((item, i) => {
      message += `${i + 1}. ${item.name}\n`;
      message += `   Size: ${item.selectedSize} | Qty: ${item.quantity}\n`;
      message += `   ₹${item.price.toLocaleString()} × ${item.quantity} = ₹${(item.price * item.quantity).toLocaleString()}\n`;
    });
    message += `─────────────────\n`;
    message += `💰 *Total: ₹${cartTotal.toLocaleString()}*\n\n`;
    message += `Please confirm my order. Thank you! 🙏`;

    const whatsappNumber = '919597267124';
    const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    // Also save order in database
    try {
      const orderData = {
        ...form,
        total_amount: cartTotal,
        payment_id: 'WHATSAPP_' + Date.now(),
        razorpay_order_id: '',
        items: cartItems.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
          size: item.selectedSize
        }))
      };
      await API.post('/orders', orderData);
    } catch (err) {
      console.error('Failed to save order to DB:', err);
    }

    clearCart();
    window.open(whatsappURL, '_blank');
    navigate('/');
    toast.success('Order sent via WhatsApp!');
  };

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="page-title-sm">Checkout</h1>

        <div className="checkout-layout">
          <div className="checkout-form-section">
            <h3>Delivery Details</h3>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="customer_name"
                className="form-control"
                placeholder="Enter your full name"
                value={form.customer_name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                placeholder="Enter phone number"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Delivery Address</label>
              <textarea
                name="address"
                className="form-control"
                placeholder="Enter complete delivery address"
                rows="4"
                value={form.address}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="checkout-summary">
            <h3>Order Summary</h3>
            <div className="checkout-items">
              {cartItems.map(item => (
                <div key={`${item.id}-${item.selectedSize}`} className="checkout-item">
                  <div className="checkout-item-info">
                    <span className="checkout-item-name">{item.name}</span>
                    <span className="checkout-item-meta">Size: {item.selectedSize} × {item.quantity}</span>
                  </div>
                  <span className="checkout-item-price">₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="summary-divider" />
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{cartTotal.toLocaleString()}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span className="free-delivery">FREE</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>₹{cartTotal.toLocaleString()}</span>
            </div>
            <div className="payment-options">
              <p className="payment-options-label">Choose Payment Method</p>

              <button
                className="btn btn-whatsapp btn-lg"
                onClick={handleWhatsAppOrder}
                style={{ width: '100%' }}
              >
                <FaWhatsapp /> Order via WhatsApp
              </button>

              <div className="payment-divider">
                <span>OR</span>
              </div>

              <button
                className="btn btn-primary btn-lg"
                onClick={handlePayment}
                disabled={loading}
                style={{ width: '100%' }}
              >
                {loading ? 'Processing...' : <><FiCreditCard /> Pay ₹{cartTotal.toLocaleString()}</>}
              </button>
            </div>
            <p className="secure-note">
              <FiLock /> Secured by Razorpay Payment Gateway
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
