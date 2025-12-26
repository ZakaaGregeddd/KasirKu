import { getDatabase } from './init';
import { Transaction, TransactionSummary, PaymentMethod, TransactionStatus, CartItem } from '@/types';
import { updateProductStock } from './products';

function generateId(): string {
  return `trx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function rowToTransaction(row: any, items: any[]): Transaction {
  return {
    id: row.id,
    transactionNumber: row.transaction_number,
    items: items.map(item => ({
      id: item.id,
      product: {
        id: item.product_id,
        name: item.product_name,
        price: item.product_price,
        category: 'lainnya',
        stock: 0,
        isAvailable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
    totalItems: row.total_items,
    subtotal: row.subtotal,
    tax: row.tax,
    grandTotal: row.grand_total,
    paymentMethod: row.payment_method as PaymentMethod,
    amountReceived: row.amount_received,
    change: row.change_amount,
    cashierName: row.cashier_name,
    cashierId: row.cashier_id || undefined,
    createdAt: new Date(row.created_at),
    status: row.status as TransactionStatus,
  };
}

function rowToSummary(row: any): TransactionSummary {
  return {
    id: row.id,
    transactionNumber: row.transaction_number,
    grandTotal: row.grand_total,
    paymentMethod: row.payment_method as PaymentMethod,
    createdAt: new Date(row.created_at),
    status: row.status as TransactionStatus,
    itemsCount: row.total_items,
  };
}

export async function createTransaction(
  transactionNumber: string,
  items: CartItem[],
  subtotal: number,
  tax: number,
  grandTotal: number,
  paymentMethod: PaymentMethod,
  amountReceived: number,
  change: number,
  cashierName: string,
  cashierId?: string
): Promise<Transaction> {
  const db = getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // Insert transaction
  await db.runAsync(
    `INSERT INTO transactions 
     (id, transaction_number, total_items, subtotal, tax, grand_total, payment_method, amount_received, change_amount, cashier_name, cashier_id, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      transactionNumber,
      totalItems,
      subtotal,
      tax,
      grandTotal,
      paymentMethod,
      amountReceived,
      change,
      cashierName,
      cashierId || null,
      'completed',
      now,
    ]
  );

  // Insert transaction items and update stock
  for (const item of items) {
    const itemId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await db.runAsync(
      `INSERT INTO transaction_items (id, transaction_id, product_id, product_name, product_price, quantity, subtotal)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        itemId,
        id,
        item.product.id,
        item.product.name,
        item.product.price,
        item.quantity,
        item.subtotal,
      ]
    );

    // Update product stock
    await updateProductStock(item.product.id, item.quantity);
  }

  const transaction = await getTransactionById(id);
  if (!transaction) throw new Error('Failed to create transaction');
  return transaction;
}

export async function getTransactionById(id: string): Promise<Transaction | null> {
  const db = getDatabase();
  const row = await db.getFirstAsync(
    'SELECT * FROM transactions WHERE id = ?',
    [id]
  );
  if (!row) return null;

  const items = await db.getAllAsync(
    'SELECT * FROM transaction_items WHERE transaction_id = ?',
    [id]
  );

  return rowToTransaction(row, items);
}

export async function getAllTransactions(): Promise<TransactionSummary[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM transactions ORDER BY created_at DESC'
  );
  return rows.map(rowToSummary);
}

export async function getTransactionsByDate(startDate: Date, endDate: Date): Promise<TransactionSummary[]> {
  const db = getDatabase();
  const rows = await db.getAllAsync(
    `SELECT * FROM transactions 
     WHERE created_at >= ? AND created_at <= ? 
     ORDER BY created_at DESC`,
    [startDate.toISOString(), endDate.toISOString()]
  );
  return rows.map(rowToSummary);
}

export async function getTodayTransactions(): Promise<TransactionSummary[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return getTransactionsByDate(today, tomorrow);
}

export async function getTodaySummary(): Promise<{
  totalTransactions: number;
  totalRevenue: number;
  totalItems: number;
}> {
  const db = getDatabase();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const result = await db.getFirstAsync<{
    total_transactions: number;
    total_revenue: number;
    total_items: number;
  }>(
    `SELECT 
      COUNT(*) as total_transactions,
      COALESCE(SUM(grand_total), 0) as total_revenue,
      COALESCE(SUM(total_items), 0) as total_items
     FROM transactions 
     WHERE created_at >= ? AND created_at <= ? AND status = 'completed'`,
    [today.toISOString(), tomorrow.toISOString()]
  );

  return {
    totalTransactions: result?.total_transactions || 0,
    totalRevenue: result?.total_revenue || 0,
    totalItems: result?.total_items || 0,
  };
}

export async function deleteTransaction(id: string): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
}

export async function getTransactionCount(): Promise<number> {
  const db = getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM transactions'
  );
  return result?.count || 0;
}
