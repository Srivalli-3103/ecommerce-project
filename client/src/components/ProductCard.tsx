import { Link } from 'react-router-dom';
import { Product } from '../types';
import Stars from './Stars';

export default function ProductCard({ product: p }: { product: Product }) {
  return (
    <Link to={`/product/${p._id}`} className="card">
      <img src={p.image} alt={p.name} loading="lazy" />
      <h3>{p.name}</h3>
      <Stars value={p.rating} count={p.numReviews} />
      <p className="price">${p.price.toFixed(2)}</p>
      {p.stock === 0 && <p className="muted">Out of stock</p>}
    </Link>
  );
}
