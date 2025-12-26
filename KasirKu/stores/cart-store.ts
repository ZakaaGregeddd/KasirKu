import { create } from 'zustand';
import { Product, CartItem } from '@/types';

interface CartState {
  transactionNumber: string;
  items: CartItem[];
  cashierName: string;
  
  // Computed values
  totalItems: number;
  subtotal: number;
  tax: number;
  grandTotal: number;
  taxRate: number;
  taxEnabled: boolean;
  
  // Actions
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  incrementQuantity: (itemId: string) => void;
  decrementQuantity: (itemId: string) => void;
  clearCart: () => void;
  setTaxRate: (rate: number) => void;
  setTaxEnabled: (enabled: boolean) => void;
  setCashierName: (name: string) => void;
  generateNewTransactionNumber: () => void;
}

const generateTransactionNumber = (): string => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `#${dateStr}${random}`;
};

const calculateTotals = (items: CartItem[], taxRate: number, taxEnabled: boolean) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const tax = taxEnabled ? Math.round(subtotal * (taxRate / 100)) : 0;
  const grandTotal = subtotal + tax;
  
  return { totalItems, subtotal, tax, grandTotal };
};

export const useCartStore = create<CartState>((set, get) => ({
  transactionNumber: generateTransactionNumber(),
  items: [],
  cashierName: 'Kasir',
  totalItems: 0,
  subtotal: 0,
  tax: 0,
  grandTotal: 0,
  taxRate: 10,
  taxEnabled: false,
  
  addItem: (product: Product, quantity: number = 1) => {
    set((state) => {
      const existingItem = state.items.find(item => item.product.id === product.id);
      
      let newItems: CartItem[];
      if (existingItem) {
        newItems = state.items.map(item =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                subtotal: (item.quantity + quantity) * item.product.price,
              }
            : item
        );
      } else {
        const newItem: CartItem = {
          id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          product,
          quantity,
          subtotal: quantity * product.price,
        };
        newItems = [...state.items, newItem];
      }
      
      const totals = calculateTotals(newItems, state.taxRate, state.taxEnabled);
      return { items: newItems, ...totals };
    });
  },
  
  removeItem: (itemId: string) => {
    set((state) => {
      const newItems = state.items.filter(item => item.id !== itemId);
      const totals = calculateTotals(newItems, state.taxRate, state.taxEnabled);
      return { items: newItems, ...totals };
    });
  },
  
  updateQuantity: (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(itemId);
      return;
    }
    
    set((state) => {
      const newItems = state.items.map(item =>
        item.id === itemId
          ? { ...item, quantity, subtotal: quantity * item.product.price }
          : item
      );
      const totals = calculateTotals(newItems, state.taxRate, state.taxEnabled);
      return { items: newItems, ...totals };
    });
  },
  
  incrementQuantity: (itemId: string) => {
    const item = get().items.find(i => i.id === itemId);
    if (item) {
      get().updateQuantity(itemId, item.quantity + 1);
    }
  },
  
  decrementQuantity: (itemId: string) => {
    const item = get().items.find(i => i.id === itemId);
    if (item) {
      get().updateQuantity(itemId, item.quantity - 1);
    }
  },
  
  clearCart: () => {
    set({
      items: [],
      totalItems: 0,
      subtotal: 0,
      tax: 0,
      grandTotal: 0,
      transactionNumber: generateTransactionNumber(),
    });
  },
  
  setTaxRate: (rate: number) => {
    set((state) => {
      const totals = calculateTotals(state.items, rate, state.taxEnabled);
      return { taxRate: rate, ...totals };
    });
  },
  
  setTaxEnabled: (enabled: boolean) => {
    set((state) => {
      const totals = calculateTotals(state.items, state.taxRate, enabled);
      return { taxEnabled: enabled, ...totals };
    });
  },
  
  setCashierName: (name: string) => {
    set({ cashierName: name });
  },
  
  generateNewTransactionNumber: () => {
    set({ transactionNumber: generateTransactionNumber() });
  },
}));
