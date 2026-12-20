import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Product, Review } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Stars from '../components/Stars';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const load = () => {
    api.get(`/products/${id}`).then((r) => setProduct(r.data)).catch(() => setNotFound(true));
    api.get(`/products/${id}/reviews`).then((r) => setReviews(r.data)).catch(() => {});
  };
  useEffect(load, [id]);

  const addToCart = async () => {
    if (!user) return navigate('/login');
    try {
      await add(product!._id, qty);
      setMessage('Added to cart');
    } catch (e) {
      setMessage(errMsg(e));
    }
  };

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    setReviewError('');
    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      setComment('');
      load();
    } catch (err) {
      setReviewError(errMsg(err));
    }
  };

  if (notFound) return <p>Product not found.</p>;
  if (!product) return <p>Loading...</p>;

  return (
    <div>
      <div className="detail">
        <img src={product.image} alt={product.name} />
        <div>
          <h1>{product.name}</h1>
          <Stars value={product.rating} count={product.numReviews} />
          <p className="price big">${product.price.toFixed(2)}</p>
          <p>{product.description}</p>
          <p className="muted">
            {product.category} · {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>
          {product.stock > 0 && (
            <div className="row">
              <select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <button className="primary" onClick={addToCart}>
                Add to cart
              </button>
            </div>
          )}
          {message && <p className="muted">{message}</p>}
        </div>
      </div>

      <section>
        <h2>Customer reviews</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r._id} className="review">
            <strong>{r.name}</strong> <Stars value={r.rating} />
            <p>{r.comment}</p>
          </div>
        ))}

        {user ? (
          <form onSubmit={submitReview} className="form">
            <h3>Write a review</h3>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} stars
                </option>
              ))}
            </select>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Your review" />
            {reviewError && <p className="error">{reviewError}</p>}
            <button className="primary">Submit review</button>
          </form>
        ) : (
          <p className="muted">Login to write a review.</p>
        )}
      </section>
    </div>
  );
}
