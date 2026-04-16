import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../services/api';

const AuthContext = createContext({});
const CartContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        const res = await authApi.me();
        setUser(res.data);
      }
    } catch {
      await SecureStore.deleteItemAsync('auth_token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    await SecureStore.setItemAsync('auth_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (email, password, name, phone) => {
    const res = await authApi.register(email, password, name, phone);
    await SecureStore.setItemAsync('auth_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('auth_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ restaurant: null, items: [] });

  const addItem = (restaurant, item) => {
    if (cart.restaurant && cart.restaurant.id !== restaurant.id) {
      // Different restaurant — replace cart
      setCart({ restaurant, items: [{ ...item, quantity: 1 }] });
      return 'replaced';
    }
    setCart(prev => {
      const exists = prev.items.find(i => i.id === item.id);
      if (exists) {
        return { ...prev, items: prev.items.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i) };
      }
      return { restaurant, items: [...prev.items, { ...item, quantity: 1 }] };
    });
    return 'added';
  };

  const removeItem = (itemId) => {
    setCart(prev => {
      const updated = prev.items.map(i => i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i).filter(i => i.quantity > 0);
      return { ...prev, items: updated, restaurant: updated.length ? prev.restaurant : null };
    });
  };

  const clearCart = () => setCart({ restaurant: null, items: [] });

  const totalItems = cart.items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addItem, removeItem, clearCart, totalItems, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export const useCart = () => useContext(CartContext);
