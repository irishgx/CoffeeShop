
// src/context/cart-context.ts
import { createContext } from 'react';
import type { CartState, CartAction } from './CartContext';

export const CartContext = createContext<{
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  itemCount: number;
  cartTotal: number;
} | undefined>(undefined);
