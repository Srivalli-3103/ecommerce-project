import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import api from '../api';
import { CartItem } from '../types';
import { useAuth } from './AuthContext';

interface CartCtx {
  items: CartItem[];
  count: number;
  total: number;
  add: (productId: string, quantity?: number) => Promise<void>;
  update: (productId: string, quantity: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  reset: () => void;
}

const Ctx = createContext<CartCtx>(null as unknown as CartCtx);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  const apply = (data: { items?: CartItem[] }) =>
    setItems((data.items || []).filter((i) => i.product));

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    const { data } = await api.get('/cart');
    apply(data);
  }, [user]);

  useEffect(() => {
    refresh().catch(() => setItems([]));
  }, [refresh]);

  const add = async (productId: string, quantity = 1) => {
    const { data } = await api.post('/cart/add', { productId, quantity });
    apply(data);
  };

  const update = async (productId: string, quantity: number) => {
    const { data } = await api.put(`/cart/${productId}`, { quantity });
    apply(data);
  };

  const remove = async (productId: string) => {
    const { data } = await api.delete(`/cart/${productId}`);
    apply(data);
  };

  const count = items.reduce((n, i) => n + i.quantity, 0);
  const total = items.reduce((n, i) => n + i.quantity * i.product.price, 0);

  return (
    <Ctx.Provider value={{ items, count, total, add, update, remove, reset: () => setItems([]) }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCart = () => useContext(Ctx);
