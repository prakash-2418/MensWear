import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPackage, FiShoppingCart, FiDollarSign, FiClock, FiLogOut, FiBox, FiList, FiAlertTriangle, FiTrendingUp } from 'react-icons/fi';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, ArcElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import API from '../../services/api';
import './Admin.css';

// Register Chart.js modules
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProducts: 0, totalOrders: 0, totalRevenue: 0, pendingOrders: 0, stockValue: 0,
    orderStatusBreakdown: { pending: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0 },
    categoryProducts: { labels: [], counts: [] },
    revenueByCategory: { labels: [], amounts: [] },
    recentOrders: [],
    lowStockProducts: []
  });

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) { navigate('/admin'); return; }
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await API.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('admin_token');
        navigate('/admin');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/admin');
  };

  // Chart configs
  const statusColors = {
    pending: '#ff9800',
    confirmed: '#2196f3',
    shipped: '#9c27b0',
    delivered: '#4caf50',
    cancelled: '#f44336'
  };

  const orderStatusData = {
    labels: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
    datasets: [{
      data: [
        stats.orderStatusBreakdown.pending,
        stats.orderStatusBreakdown.confirmed,
        stats.orderStatusBreakdown.shipped,
        stats.orderStatusBreakdown.delivered,
        stats.orderStatusBreakdown.cancelled
      ],
      backgroundColor: [
        '#ff980088', '#2196f388', '#9c27b088', '#4caf5088', '#f4433688'
      ],
      borderColor: [
        '#ff9800', '#2196f3', '#9c27b0', '#4caf50', '#f44336'
      ],
      borderWidth: 2,
      hoverOffset: 8
    }]
  };

  const categoryBarData = {
    labels: stats.categoryProducts.labels,
    datasets: [{
      label: 'Products',
      data: stats.categoryProducts.counts,
      backgroundColor: 'rgba(212,168,83,0.3)',
      borderColor: '#d4a853',
      borderWidth: 2,
      borderRadius: 6,
      hoverBackgroundColor: 'rgba(212,168,83,0.6)'
    }]
  };

  const revenueBarData = {
    labels: stats.revenueByCategory.labels,
    datasets: [{
      label: 'Revenue (₹)',
      data: stats.revenueByCategory.amounts,
      backgroundColor: 'rgba(76,175,80,0.3)',
      borderColor: '#4caf50',
      borderWidth: 2,
      borderRadius: 6,
      hoverBackgroundColor: 'rgba(76,175,80,0.6)'
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a1a',
        borderColor: 'rgba(212,168,83,0.3)',
        borderWidth: 1,
        titleColor: '#d4a853',
        bodyColor: '#fafafa',
        padding: 12,
        cornerRadius: 8
      }
    },
    scales: {
      x: {
        ticks: { color: '#888', font: { size: 11 } },
        grid: { color: 'rgba(255,255,255,0.04)' },
        border: { color: 'rgba(255,255,255,0.06)' }
      },
      y: {
        ticks: { color: '#888', font: { size: 11 } },
        grid: { color: 'rgba(255,255,255,0.04)' },
        border: { color: 'rgba(255,255,255,0.06)' },
        beginAtZero: true
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#ccc',
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 10,
          font: { size: 11 }
        }
      },
      tooltip: {
        backgroundColor: '#1a1a1a',
        borderColor: 'rgba(212,168,83,0.3)',
        borderWidth: 1,
        titleColor: '#d4a853',
        bodyColor: '#fafafa',
        padding: 12,
        cornerRadius: 8
      }
    }
  };

  const totalStatusOrders = Object.values(stats.orderStatusBreakdown).reduce((a, b) => a + b, 0);
  const deliveredPercent = totalStatusOrders > 0
    ? Math.round((stats.orderStatusBreakdown.delivered / totalStatusOrders) * 100) : 0;

  return (
    <div className="admin-page">
      <div className="admin-sidebar">
        <div className="sidebar-logo">
          <span className="logo-text">BIGG BOSS</span>
          <span className="logo-sub">ADMIN</span>
        </div>
        <nav className="sidebar-nav">
          <Link to="/admin/dashboard" className="sidebar-link active">
            <FiBox /> Dashboard
          </Link>
          <Link to="/admin/products" className="sidebar-link">
            <FiPackage /> Products
          </Link>
          <Link to="/admin/orders" className="sidebar-link">
            <FiList /> Orders
          </Link>
        </nav>
        <button className="sidebar-logout" onClick={handleLogout}>
          <FiLogOut /> Logout
        </button>
      </div>

      <div className="admin-content">
        <h1 className="admin-title">Dashboard Overview</h1>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(212,168,83,0.15)', color: 'var(--gold)' }}>
              <FiPackage />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-value">{stats.totalProducts}</span>
              <span className="stat-card-label">Total Products</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(76,175,80,0.15)', color: '#4caf50' }}>
              <FiShoppingCart />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-value">{stats.totalOrders}</span>
              <span className="stat-card-label">Total Orders</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(33,150,243,0.15)', color: '#2196f3' }}>
              <FiDollarSign />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-value">₹{stats.totalRevenue.toLocaleString()}</span>
              <span className="stat-card-label">Total Revenue</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(255,152,0,0.15)', color: '#ff9800' }}>
              <FiClock />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-value">{stats.pendingOrders}</span>
              <span className="stat-card-label">Pending Orders</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(156,39,176,0.15)', color: '#9c27b0' }}>
              <FiTrendingUp />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-value">₹{stats.stockValue.toLocaleString()}</span>
              <span className="stat-card-label">Stock Value</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(76,175,80,0.15)', color: '#4caf50' }}>
              <FiBox />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-value">{deliveredPercent}%</span>
              <span className="stat-card-label">Completion Rate</span>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="charts-grid">
          {/* Order Status Doughnut */}
          <div className="chart-card">
            <h3 className="chart-title">Order Status</h3>
            <div className="chart-container doughnut-chart">
              <Doughnut data={orderStatusData} options={doughnutOptions} />
            </div>
            <div className="status-summary">
              {Object.entries(stats.orderStatusBreakdown).map(([status, count]) => (
                <div key={status} className="status-row">
                  <span className="status-dot" style={{ background: statusColors[status] }}></span>
                  <span className="status-name">{status}</span>
                  <span className="status-count">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Products by Category Bar */}
          <div className="chart-card">
            <h3 className="chart-title">Products by Category</h3>
            <div className="chart-container bar-chart">
              <Bar data={categoryBarData} options={chartOptions} />
            </div>
          </div>

          {/* Revenue by Category Bar */}
          <div className="chart-card">
            <h3 className="chart-title">Revenue by Category</h3>
            <div className="chart-container bar-chart">
              {stats.revenueByCategory.labels.length > 0 ? (
                <Bar data={revenueBarData} options={chartOptions} />
              ) : (
                <div className="chart-empty">No revenue data yet</div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Row: Recent Orders + Low Stock */}
        <div className="bottom-grid">
          {/* Recent Orders */}
          <div className="chart-card">
            <h3 className="chart-title">Recent Orders</h3>
            {stats.recentOrders.length === 0 ? (
              <div className="chart-empty">No orders yet</div>
            ) : (
              <div className="recent-orders-list">
                {stats.recentOrders.map(order => (
                  <div key={order.id} className="recent-order-item">
                    <div className="recent-order-info">
                      <span className="recent-order-id">#{order.id}</span>
                      <span className="recent-order-name">{order.customer_name}</span>
                    </div>
                    <span className="recent-order-amount">₹{order.total_amount?.toLocaleString()}</span>
                    <span className="status-badge-sm" style={{
                      background: `${statusColors[order.status]}20`,
                      color: statusColors[order.status]
                    }}>
                      {order.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low Stock Alerts */}
          <div className="chart-card">
            <h3 className="chart-title">
              <FiAlertTriangle style={{ color: '#ff9800' }} /> Low Stock Alerts
            </h3>
            {stats.lowStockProducts.length === 0 ? (
              <div className="chart-empty" style={{ color: '#4caf50' }}>All products well stocked! ✅</div>
            ) : (
              <div className="low-stock-list">
                {stats.lowStockProducts.map(product => (
                  <div key={product.id} className="low-stock-item">
                    <div className="low-stock-info">
                      <span className="low-stock-name">{product.name}</span>
                      <span className="low-stock-category">{product.category}</span>
                    </div>
                    <div className="low-stock-bar-wrap">
                      <div className="low-stock-bar">
                        <div
                          className="low-stock-fill"
                          style={{
                            width: `${Math.min((product.stock / 50) * 100, 100)}%`,
                            background: product.stock < 5 ? '#f44336' : product.stock < 10 ? '#ff9800' : '#d4a853'
                          }}
                        />
                      </div>
                      <span className="low-stock-count" style={{
                        color: product.stock < 5 ? '#f44336' : product.stock < 10 ? '#ff9800' : '#d4a853'
                      }}>
                        {product.stock} left
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <Link to="/admin/products" className="action-card">
              <FiPackage />
              <span>Manage Products</span>
            </Link>
            <Link to="/admin/orders" className="action-card">
              <FiList />
              <span>View Orders</span>
            </Link>
            <Link to="/" className="action-card">
              <FiShoppingCart />
              <span>Visit Store</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
