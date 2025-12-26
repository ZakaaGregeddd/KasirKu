// Cart types

import { Product } from './product';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  subtotal: number;
}

export interface Cart {
  id: string;
  transactionNumber: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  tax: number;
  grandTotal: number;
  cashierName: string;
  cashierId?: string;
  createdAt: Date;
}
