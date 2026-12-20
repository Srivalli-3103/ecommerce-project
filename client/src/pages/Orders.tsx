import { useEffect, useState } from 'react';
import api from '../api';
import { Order } from '../types';

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    api.get('/orders/my').then((r) => setOrders(r.data)).catch(() => setOrders([]));
  }, []);

  if (!orders) return <p>Loading...</p>;
  if (orders.length === 0) return <p>You have no orders yet.</p>;

  return (
    <div>
      <h1>Your orders</h1>
      {orders.map((o) => (
        <div key={o._id} className="order">
          <div className="row between">
            <span className="muted">
              {new Date(o.createdAt).toLocaleDateString()} · #{o._id.slice(-6)}
            </span>
            <span className={`badge ${o.status}`}>{o.status}</span>
          </div>
          {o.items.map((i) => (
            <p key={i.product}>
              {i.name} × {i.quantity} — ${(i.price * i.quantity).toFixed(2)}
            </p>
          ))}
          <strong>Total: ${o.total.toFixed(2)}</strong>
          <p className="muted">
            Ship to: {o.address.fullName}, {o.address.address}, {o.address.city}
          </p>
        </div>
      ))}
    </div>
  );
}
