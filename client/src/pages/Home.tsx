import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';

interface Result {
  products: Product[];
  page: number;
  pages: number;
  total: number;
}

export default function Home() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<Result | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/products/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const query = params.toString();
  useEffect(() => {
    setData(null);
    setError('');
    api
      .get(`/products?${query}`)
      .then((r) => setData(r.data))
      .catch(() => setError('Could not load products. Is the server running?'));
  }, [query]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  return (
    <div>
      <div className="filters">
        <select value={params.get('category') || ''} onChange={(e) => setParam('category', e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={params.get('sort') || 'newest'} onChange={(e) => setParam('sort', e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
        <input
          type="number"
          min="0"
          placeholder="Min $"
          defaultValue={params.get('minPrice') || ''}
          onBlur={(e) => setParam('minPrice', e.target.value)}
        />
        <input
          type="number"
          min="0"
          placeholder="Max $"
          defaultValue={params.get('maxPrice') || ''}
          onBlur={(e) => setParam('maxPrice', e.target.value)}
        />
      </div>

      {params.get('q') && <p className="muted">Results for "{params.get('q')}"</p>}
      {error && <p className="error">{error}</p>}
      {!data && !error && <p>Loading...</p>}
      {data && data.products.length === 0 && <p>No products found.</p>}

      {data && (
        <>
          <div className="grid">
            {data.products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
          {data.pages > 1 && (
            <div className="pager">
              <button disabled={data.page <= 1} onClick={() => setParam('page', String(data.page - 1))}>
                Previous
              </button>
              <span>
                Page {data.page} of {data.pages}
              </span>
              <button disabled={data.page >= data.pages} onClick={() => setParam('page', String(data.page + 1))}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
