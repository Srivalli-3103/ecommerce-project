import { FormEvent, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Order, Product } from '../types';

const empty = { name: '', description: '', price: '', stock: '', category: '', image: '' };

function ProductsAdmin() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = () =>
    api.get('/products?limit=100').then((r) => setProducts(r.data.products)).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const body = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (editId) await api.put(`/products/${editId}`, body);
      else await api.post('/products', body);
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const edit = (p: Product) => {
    setEditId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      stock: String(p.stock),
      category: p.category,
      image: p.image,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const del = async (id: string) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    load();
  };

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <div>
      <form onSubmit={submit} className="form">
        <h3>{editId ? 'Edit product' : 'Add product'}</h3>
        <input required placeholder="Name" value={form.name} onChange={set('name')} />
        <input required placeholder="Category" value={form.category} onChange={set('category')} />
        <input required type="number" min="0" step="0.01" placeholder="Price" value={form.price} onChange={set('price')} />
        <input required type="number" min="0" placeholder="Stock" value={form.stock} onChange={set('stock')} />
        <input placeholder="Image URL" value={form.image} onChange={set('image')} />
        <textarea placeholder="Description" value={form.description} onChange={set('description')} />
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button className="primary">{editId ? 'Update' : 'Add'}</button>
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm(empty);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>${p.price.toFixed(2)}</td>
              <td>{p.stock}</td>
              <td>
                <button className="link" onClick={() => edit(p)}>
                  Edit
                </button>{' '}
                <button className="link" onClick={() => del(p._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OrdersAdmin() {
  const [orders, setOrders] = useState<Order[]>([]);

  const load = () => api.get('/orders').then((r) => setOrders(r.data)).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id: string, status: string) => {
    await api.put(`/orders/${id}/status`, { status });
    load();
  };

  if (orders.length === 0) return <p>No orders yet.</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>Order</th>
          <th>Customer</th>
          <th>Total</th>
          <th>Date</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o._id}>
            <td>#{o._id.slice(-6)}</td>
            <td>{typeof o.user === 'string' ? o.user : o.user?.name}</td>
            <td>${o.total.toFixed(2)}</td>
            <td>{new Date(o.createdAt).toLocaleDateString()}</td>
            <td>
              <select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)}>
                <option value="placed">placed</option>
                <option value="shipped">shipped</option>
                <option value="delivered">delivered</option>
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Admin() {
  const [tab, setTab] = useState<'products' | 'orders'>('products');
  return (
    <div>
      <h1>Admin dashboard</h1>
      <div className="row">
        <button className={tab === 'products' ? 'primary' : ''} onClick={() => setTab('products')}>
          Products
        </button>
        <button className={tab === 'orders' ? 'primary' : ''} onClick={() => setTab('orders')}>
          Orders
        </button>
      </div>
      {tab === 'products' ? <ProductsAdmin /> : <OrdersAdmin />}
    </div>
  );
}
