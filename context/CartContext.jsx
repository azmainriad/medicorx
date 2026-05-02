"use client";

import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("medicrx_cart");
      if (saved) setCart(JSON.parse(saved));
    } catch (e) {}
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("medicrx_cart", JSON.stringify(cart));
    }
  }, [cart, isLoaded]);

  // item shape: { medicineId, name, genericName, price, quantity, maxStock }
  const addItem = (medicine, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.medicineId === (medicine._id || medicine.medicineId));
      if (existing) {
        return prev.map((i) =>
          i.medicineId === existing.medicineId
            ? { ...i, quantity: Math.min(i.quantity + quantity, i.maxStock) }
            : i
        );
      }
      return [
        ...prev,
        {
          medicineId: medicine._id || medicine.medicineId,
          name: medicine.name,
          genericName: medicine.genericName || "",
          price: medicine.price || 0,
          quantity,
          maxStock: medicine.stock || 99,
        },
      ];
    });
  };

  // Alias so both addItem and addToCart work
  const addToCart = addItem;

  const removeItem = (medicineId) => {
    setCart((prev) => prev.filter((i) => i.medicineId !== medicineId));
  };

  const updateQuantity = (medicineId, quantity) => {
    setCart((prev) =>
      prev.map((i) =>
        i.medicineId === medicineId ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxStock)) } : i
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("medicrx_cart");
  };

  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const grandTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  // Legacy compat
  const cartTotal = itemCount;
  const cartSubtotal = grandTotal;

  return (
    <CartContext.Provider
      value={{
        cart,
        addItem,
        addToCart,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        grandTotal,
        // legacy
        cartTotal,
        cartSubtotal,
        removeFromCart: removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
