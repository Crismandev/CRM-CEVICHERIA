import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import type { Producto, CartItem } from '../types/database';

interface CartContextType {
  cart: CartItem[];
  addToCart: (producto: Producto) => void;
  removeFromCart: (productoId: string | number) => void;
  decrementQuantity: (productoId: string | number) => void;
  updateItemNote: (productoId: string | number, notas: string) => void;
  clearCart: () => void;
  replaceTableCart: (table: string, items: CartItem[]) => void;
  total: number;
  totalItems: number;
  activeTable: string | null;
  setActiveTable: (table: string | null) => void;
  getTableCart: (table: string) => CartItem[];
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const CARTS_KEY = 'pos_table_carts';

function readStoredCarts(): { [table: string]: CartItem[] } {
  try {
    const saved = sessionStorage.getItem(CARTS_KEY) || localStorage.getItem(CARTS_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [carts, setCarts] = useState<{ [table: string]: CartItem[] }>(() => readStoredCarts());
  const [activeTable, setActiveTable] = useState<string | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(CARTS_KEY, JSON.stringify(carts));
      localStorage.setItem(CARTS_KEY, JSON.stringify(carts));
    } catch {
      // El almacenamiento puede estar bloqueado; el carrito sigue en memoria.
    }
  }, [carts]);

  const cart = useMemo(() => {
    if (!activeTable) return [];
    return carts[activeTable] || [];
  }, [carts, activeTable]);

  const getTableCart = useCallback((table: string) => {
    return carts[table] || [];
  }, [carts]);

  const replaceTableCart = useCallback((table: string, items: CartItem[]) => {
    setCarts((prevCarts) => ({
      ...prevCarts,
      [table]: items,
    }));
  }, []);

  const addToCart = useCallback((producto: Producto) => {
    if (!activeTable) return;

    setCarts((prevCarts) => {
      const prevCart = prevCarts[activeTable] || [];
      const existingItemIndex = prevCart.findIndex((item) => String(item.producto.id) === String(producto.id));
      let newCart = [...prevCart];

      if (existingItemIndex > -1) {
        const existingItem = prevCart[existingItemIndex];
        newCart[existingItemIndex] = {
          ...existingItem,
          cantidad: existingItem.cantidad + 1,
        };
      } else {
        newCart = [...prevCart, { producto, cantidad: 1, notasEspeciales: '' }];
      }

      return {
        ...prevCarts,
        [activeTable]: newCart,
      };
    });
  }, [activeTable]);

  const updateItemNote = useCallback((productoId: string | number, notas: string) => {
    if (!activeTable) return;

    setCarts((prevCarts) => {
      const prevCart = prevCarts[activeTable] || [];
      const newCart = prevCart.map((item) => {
        if (String(item.producto.id) === String(productoId)) {
          return { ...item, notasEspeciales: notas };
        }
        return item;
      });

      return {
        ...prevCarts,
        [activeTable]: newCart,
      };
    });
  }, [activeTable]);

  const removeFromCart = useCallback((productoId: string | number) => {
    if (!activeTable) return;

    setCarts((prevCarts) => {
      const prevCart = prevCarts[activeTable] || [];
      const newCart = prevCart.filter((item) => String(item.producto.id) !== String(productoId));

      return {
        ...prevCarts,
        [activeTable]: newCart,
      };
    });
  }, [activeTable]);

  const decrementQuantity = useCallback((productoId: string | number) => {
    if (!activeTable) return;

    setCarts((prevCarts) => {
      const prevCart = prevCarts[activeTable] || [];
      const existingItemIndex = prevCart.findIndex((item) => String(item.producto.id) === String(productoId));

      if (existingItemIndex === -1) return prevCarts;

      const existingItem = prevCart[existingItemIndex];
      let newCart = [...prevCart];

      if (existingItem.cantidad > 1) {
        newCart[existingItemIndex] = {
          ...existingItem,
          cantidad: existingItem.cantidad - 1,
        };
      } else {
        newCart = prevCart.filter((item) => String(item.producto.id) !== String(productoId));
      }

      return {
        ...prevCarts,
        [activeTable]: newCart,
      };
    });
  }, [activeTable]);

  const clearCart = useCallback(() => {
    if (!activeTable) return;

    setCarts((prevCarts) => {
      const newCarts = { ...prevCarts };
      delete newCarts[activeTable];
      return newCarts;
    });
  }, [activeTable]);

  const total = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.producto.precio * item.cantidad), 0);
  }, [cart]);

  const totalItems = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.cantidad, 0);
  }, [cart]);

  const value = {
    cart,
    addToCart,
    removeFromCart,
    decrementQuantity,
    updateItemNote,
    clearCart,
    replaceTableCart,
    total,
    totalItems,
    activeTable,
    setActiveTable,
    getTableCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
