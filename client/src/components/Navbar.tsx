import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count, reset } = useCart();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/');
  };

  const signOut = () => {
    logout();
    reset();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="logo">
        shop<span>.</span>
      </Link>
      <form onSubmit={search} className="search">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" />
        <button type="submit">Search</button>
      </form>
      <nav>
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user && <Link to="/orders">Orders</Link>}
        <Link to="/cart">Cart ({count})</Link>
        {user ? (
          <button className="link" onClick={signOut}>
            Logout ({user.name})
          </button>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>
    </header>
  );
}
