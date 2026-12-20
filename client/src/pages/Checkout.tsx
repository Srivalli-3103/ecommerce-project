import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useCart } from '../context/CartContext';
import { Address } from '../types';

export default function Checkout() {
  const { items, total, reset } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState<Address>({
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const field = (key: keyof Address, label: string) => (
    <input
      required
      placeholder={label}
      value={address[key]}
      onChange={(e) => setAddress({ ...address, [key]: e.target.value })}
    />
  );

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/orders', { address });
      reset();
      navigate('/orders');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0)
    return (
      <p>
        Your cart is empty. <Link to="/">Go shopping</Link>
      </p>
    );

  return (
    <div className="two-col">
      <form onSubmit={placeOrder} className="form">
        <h1>Shipping address</h1>
        {field('fullName', 'Full name')}
        {field('address', 'Address')}
        {field('city', 'City')}
        {field('postalCode', 'Postal code')}
        {field('phone', 'Phone')}
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? 'Placing order...' : 'Place order'}
        </button>
        <p className="muted">Payment: cash on delivery (Stripe can be added later).</p>
      </form>
      <div>
        <h2>Order summary</h2>
        {items.map(({ product, quantity }) => (
          <p key={product._id}>
            {product.name} × {quantity} — ${(product.price * quantity).toFixed(2)}
          </p>
        ))}
        <h3>Total: ${total.toFixed(2)}</h3>
      </div>
    </div>
  );
}
