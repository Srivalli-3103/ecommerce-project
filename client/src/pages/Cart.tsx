import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, total, update, remove } = useCart();
  const navigate = useNavigate();

  if (items.length === 0)
    return (
      <div>
        <h1>Your cart is empty</h1>
        <Link to="/">Continue shopping</Link>
      </div>
    );

  return (
    <div>
      <h1>Shopping cart</h1>
      {items.map(({ product, quantity }) => (
        <div key={product._id} className="cart-row">
          <img src={product.image} alt={product.name} />
          <div className="grow">
            <Link to={`/product/${product._id}`}>{product.name}</Link>
            <p className="price">${product.price.toFixed(2)}</p>
          </div>
          <select value={quantity} onChange={(e) => update(product._id, Number(e.target.value)).catch(() => {})}>
            {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => i + 1).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <button className="link" onClick={() => remove(product._id)}>
            Remove
          </button>
        </div>
      ))}
      <h2>Subtotal: ${total.toFixed(2)}</h2>
      <button className="primary" onClick={() => navigate('/checkout')}>
        Proceed to checkout
      </button>
    </div>
  );
}
