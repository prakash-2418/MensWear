import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiPackage, FiBox, FiList, FiLogOut, FiX, FiUpload } from 'react-icons/fi';
import API from '../../services/api';
import toast from 'react-hot-toast';
import './Admin.css';

export default function ManageProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({
    name: '', category: 'Shirt', price: '', size: 'S,M,L,XL', color: '',
    description: '', stock: '', trending: false, image: null
  });

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) { navigate('/admin'); return; }
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await API.get('/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const resetForm = () => {
    setForm({ name: '', category: 'Shirt', price: '', size: 'S,M,L,XL', color: '', description: '', stock: '', trending: false, image: null });
    setEditingProduct(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name, category: product.category, price: product.price,
      size: product.size, color: product.color || '', description: product.description || '',
      stock: product.stock, trending: product.trending === 1, image: null
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(form).forEach(key => {
      if (key === 'image') {
        if (form.image) formData.append('image', form.image);
      } else if (key === 'trending') {
        formData.append(key, form[key] ? '1' : '0');
      } else {
        formData.append(key, form[key]);
      }
    });

    try {
      if (editingProduct) {
        if (!form.image && editingProduct.image_url) {
          formData.append('image_url', editingProduct.image_url);
        }
        await API.put(`/admin/products/${editingProduct.id}`, formData);
        toast.success('Product updated!');
      } else {
        await API.post('/admin/products', formData);
        toast.success('Product added!');
      }
      setShowModal(false);
      resetForm();
      loadProducts();
    } catch (err) {
      toast.error('Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await API.delete(`/admin/products/${id}`);
      toast.success('Product deleted');
      loadProducts();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/admin');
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
          <Link to="/admin/products" className="sidebar-link active"><FiPackage /> Products</Link>
          <Link to="/admin/orders" className="sidebar-link"><FiList /> Orders</Link>
        </nav>
        <button className="sidebar-logout" onClick={handleLogout}><FiLogOut /> Logout</button>
      </div>

      <div className="admin-content">
        <div className="admin-header-row">
          <h1 className="admin-title">Manage Products</h1>
          <button className="btn btn-primary" onClick={openAddModal}>
            <FiPlus /> Add Product
          </button>
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Trending</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div className="table-product">
                        <div className="table-product-img">
                          {product.image_url ? (
                            <img src={`http://localhost:5000${product.image_url}`} alt="" />
                          ) : (
                            <FiPackage />
                          )}
                        </div>
                        <span>{product.name}</span>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td className="gold-text">₹{product.price.toLocaleString()}</td>
                    <td>{product.stock}</td>
                    <td>{product.trending ? '🔥' : '—'}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => openEditModal(product)}>
                          <FiEdit2 />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(product.id)}>
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Product Name</label>
                  <input type="text" className="form-control" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select className="form-control" value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}>
                    <option>Shirt</option><option>T-Shirt</option><option>Jeans</option>
                    <option>Pant</option><option>Kurta</option><option>Formal</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input type="number" className="form-control" value={form.price}
                    onChange={e => setForm({ ...form, price: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input type="number" className="form-control" value={form.stock}
                    onChange={e => setForm({ ...form, stock: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Sizes (comma-separated)</label>
                  <input type="text" className="form-control" value={form.size}
                    onChange={e => setForm({ ...form, size: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Color</label>
                  <input type="text" className="form-control" value={form.color}
                    onChange={e => setForm({ ...form, color: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" rows="3" value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-row" style={{ alignItems: 'center' }}>
                <div className="form-group">
                  <label>Product Image</label>
                  <div className="file-upload">
                    <FiUpload />
                    <span>{form.image ? form.image.name : 'Choose file'}</span>
                    <input type="file" accept="image/*"
                      onChange={e => setForm({ ...form, image: e.target.files[0] })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="checkbox-label">
                    <input type="checkbox" checked={form.trending}
                      onChange={e => setForm({ ...form, trending: e.target.checked })} />
                    <span>Mark as Trending</span>
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
