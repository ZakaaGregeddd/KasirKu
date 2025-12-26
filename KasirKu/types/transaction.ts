// Transaction types

import { CartItem } from './cart';

export type PaymentMethod = 'tunai' | 'qris' | 'debit' | 'transfer';
export type TransactionStatus = 'pending' | 'completed' | 'cancelled';

export interface Transaction {
  id: string;
  transactionNumber: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  tax: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  change: number;
  cashierName: string;
  cashierId?: string;
  createdAt: Date;
  status: TransactionStatus;
}

export interface TransactionSummary {
  id: string;
  transactionNumber: string;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  createdAt: Date;
  status: TransactionStatus;
  itemsCount: number;
}

export const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: string }[] = [
  { value: 'tunai', label: 'Tunai', icon: 'cash' },
  { value: 'qris', label: 'QRIS', icon: 'qr-code' },
  { value: 'debit', label: 'Debit', icon: 'card' },
  { value: 'transfer', label: 'Transfer', icon: 'swap-horizontal' },
];
