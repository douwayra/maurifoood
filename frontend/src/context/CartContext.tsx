import React, { createContext, useContext, useState, useEffect } from 'react';
import type { MenuItem, Restaurant } from '../types';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface CartContextProps {
  restaurantId: number | null;
  restaurantName: string;
  items: CartItem[];
  addToCart: (item: MenuItem, restaurant: Restaurant) => void;
  updateQuantity: (itemId: number, change: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartTotal: number;
  deliveryFee: number;
  district: string;
  setDistrict: React.Dispatch<React.SetStateAction<string>>;
}

const CartContext = createContext<CartContextProps | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [restaurantName, setRestaurantName] = useState<string>('');
  const [items, setItems] = useState<CartItem[]>([]);
  const [district, setDistrict] = useState<string>('Tevragh Zeina');
  const [deliveryFee, setDeliveryFee] = useState<number>(40);

  // Charger le panier depuis localStorage au démarrage
  useEffect(() => {
    const savedCart = sessionStorage.getItem('maurifood_cart');
    if (savedCart) {
      try {
        const { rId, rName, cartItems, dist } = JSON.parse(savedCart);
        setRestaurantId(rId);
        setRestaurantName(rName);
        setItems(cartItems || []);
        if (dist) setDistrict(dist);
      } catch (e) {
        console.error('Erreur de chargement du panier :', e);
      }
    }
  }, []);

  // Sauvegarder le panier dans localStorage quand il change
  useEffect(() => {
    sessionStorage.setItem('maurifood_cart', JSON.stringify({
      rId: restaurantId,
      rName: restaurantName,
      cartItems: items,
      dist: district
    }));
  }, [restaurantId, restaurantName, items, district]);

  // Recalculer les frais de livraison
  useEffect(() => {
    let fee = 40;
    const distLower = district.toLowerCase();
    if (distLower.includes('ksar')) fee = 50;
    else if (distLower.includes('arafat')) fee = 65;
    else if (distLower.includes('sebkha')) fee = 60;
    else if (distLower.includes('dar naim')) fee = 70;
    else if (distLower.includes('carrefour')) fee = 60;
    setDeliveryFee(fee);
  }, [district]);

  const addToCart = (item: MenuItem, restaurant: Restaurant) => {
    if (restaurantId && restaurantId !== restaurant.id) {
      const confirmClear = window.confirm(
        `Votre panier contient déjà des plats de "${restaurantName}". Voulez-vous le vider pour commander chez "${restaurant.name}" ?`
      );
      if (confirmClear) {
        setRestaurantId(restaurant.id);
        setRestaurantName(restaurant.name);
        setItems([{ id: item.id, name: item.name, price: item.price, quantity: 1 }]);
      }
      return;
    }

    if (!restaurantId) {
      setRestaurantId(restaurant.id);
      setRestaurantName(restaurant.name);
    }

    setItems((prevItems) => {
      const existing = prevItems.find((i) => i.id === item.id);
      if (existing) {
        return prevItems.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prevItems, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId: number, change: number) => {
    setItems((prevItems) => {
      const updated = prevItems.map((i) => {
        if (i.id === itemId) {
          const newQty = i.quantity + change;
          return newQty > 0 ? { ...i, quantity: newQty } : null;
        }
        return i;
      }).filter(Boolean) as CartItem[];

      if (updated.length === 0) {
        setRestaurantId(null);
        setRestaurantName('');
      }
      return updated;
    });
  };

  const clearCart = () => {
    setRestaurantId(null);
    setRestaurantName('');
    setItems([]);
  };

  const cartSubtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartTotal = cartSubtotal > 0 ? cartSubtotal + deliveryFee : 0;

  return (
    <CartContext.Provider
      value={{
        restaurantId,
        restaurantName,
        items,
        addToCart,
        updateQuantity,
        clearCart,
        cartSubtotal,
        cartTotal,
        deliveryFee,
        district,
        setDistrict,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart doit être utilisé à l\'intérieur d\'un CartProvider');
  }
  return context;
};
