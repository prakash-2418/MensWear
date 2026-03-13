import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBox, FiPackage, FiList, FiLogOut } from 'react-icons/fi';
import API from '../../services/api';
import toast from 'react-hot-toast';
import './Admin.css';

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) { navigate('/admin'); return; }
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const res = await API.get('/admin/orders');
      setOrders(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('admin_token');
        navigate('/admin');
      }
    }
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/admin/orders/${id}`, { status });
      toast.success('Status updated');
      loadOrders();
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/admin');
  };

  const statusColors = {
    pending: '#ff9800',
    confirmed: '#2196f3',
    shipped: '#9c27b0',
    delivered: '#4caf50',
    cancelled: '#f44336'
  };

  return (
    <div className="admin-page">
      <div className="admin-sidebar">
        <div className="sidebar-logo">
          <span className="logo-text">BIGG BOSS</span>
          <span className="logo-sub">ADMIN</span>
        </div>
        <nav className="sidebar-nav">
          <Link to="/admin/dashboard" className="sidebar-link"><FiBox /> Dashboard</Link>
          <Link to="/admin/products" className="sidebar-link"><FiPackage /> Products</Link>
          <Link to="/admin/orders" className="sidebar-link active"><FiList /> Orders</Link>
        </nav>
        <button className="sidebar-logout" onClick={handleLogout}><FiLogOut /> Logout</button>
      </div>

      <div className="admin-content">
        <h1 className="admin-title">Orders</h1>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="no-data">No orders yet</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td><strong>#{order.id}</strong></td>
                    <td>{order.customer_name}</td>
                    <td>{order.phone}</td>
                    <td className="gold-text">₹{order.total_amount?.toLocaleString()}</td>
                    <td>
                      <span className="status-badge" style={{ background: `${statusColors[order.status]}20`, color: statusColors[order.status] }}>
                        {order.status}
                      </span>
                    </td>
                    <td>{order.created_at ? new Date(order.created_at).toLocaleDateString() : '—'}</td>
                    <td>
                      <select
                        className="status-select"
                        value={order.status}
                        onChange={e => updateStatus(order.id, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
