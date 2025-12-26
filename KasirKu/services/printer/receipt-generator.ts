import { ReceiptData, ReceiptItem } from '@/types';
import { Transaction, CartItem } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils';

interface GenerateReceiptOptions {
  transaction: Transaction;
  items: CartItem[];
  storeName: string;
  storeAddress?: string;
  storePhone?: string;
  cashierName?: string;
}

/**
 * Generate receipt data from transaction
 */
export function generateReceiptData(options: GenerateReceiptOptions): ReceiptData {
  const { transaction, items, storeName, storeAddress, storePhone, cashierName } = options;

  const receiptItems: ReceiptItem[] = items.map((item) => ({
    productName: item.product.name,
    quantity: item.quantity,
    price: item.product.price,
    subtotal: item.product.price * item.quantity,
  }));

  return {
    transactionNumber: transaction.transactionNumber,
    date: transaction.createdAt,
    storeName,
    storeAddress,
    storePhone,
    cashierName,
    items: receiptItems,
    subtotal: transaction.subtotal,
    tax: transaction.tax,
    total: transaction.grandTotal,
    paymentMethod: getPaymentMethodLabel(transaction.paymentMethod),
    amountPaid: transaction.amountReceived,
    change: transaction.change,
  };
}

/**
 * Get human-readable payment method label
 */
function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    cash: 'Tunai',
    qris: 'QRIS',
    debit: 'Kartu Debit',
    credit: 'Kartu Kredit',
    transfer: 'Transfer Bank',
    ewallet: 'E-Wallet',
  };
  return labels[method] || method;
}

/**
 * Generate receipt as plain text for display/export
 */
export function generateReceiptText(data: ReceiptData, paperWidth: number = 32): string {
  const separator = '='.repeat(paperWidth);
  const lineSeparator = '-'.repeat(paperWidth);
  
  let text = '';
  
  // Header
  text += centerText(data.storeName, paperWidth) + '\n';
  if (data.storeAddress) {
    text += centerText(data.storeAddress, paperWidth) + '\n';
  }
  if (data.storePhone) {
    text += centerText('Telp: ' + data.storePhone, paperWidth) + '\n';
  }
  text += separator + '\n';
  
  // Transaction Info
  text += 'No: ' + data.transactionNumber + '\n';
  text += 'Tgl: ' + formatDateTime(data.date) + '\n';
  if (data.cashierName) {
    text += 'Kasir: ' + data.cashierName + '\n';
  }
  text += lineSeparator + '\n';
  
  // Items
  for (const item of data.items) {
    const itemName = item.productName.length > paperWidth - 2
      ? item.productName.substring(0, paperWidth - 5) + '...'
      : item.productName;
    
    text += itemName + '\n';
    text += rightAlignText(
      `  ${item.quantity} x ${formatCurrency(item.price)}`,
      formatCurrency(item.subtotal),
      paperWidth
    ) + '\n';
  }
  
  text += lineSeparator + '\n';
  
  // Totals
  text += rightAlignText('Subtotal:', formatCurrency(data.subtotal), paperWidth) + '\n';
  
  if (data.tax && data.tax > 0) {
    text += rightAlignText('PPN:', formatCurrency(data.tax), paperWidth) + '\n';
  }
  
  if (data.discount && data.discount > 0) {
    text += rightAlignText('Diskon:', '-' + formatCurrency(data.discount), paperWidth) + '\n';
  }
  
  text += rightAlignText('TOTAL:', formatCurrency(data.total), paperWidth) + '\n';
  text += lineSeparator + '\n';
  
  // Payment
  text += rightAlignText(data.paymentMethod + ':', formatCurrency(data.amountPaid), paperWidth) + '\n';
  
  if (data.change && data.change > 0) {
    text += rightAlignText('Kembalian:', formatCurrency(data.change), paperWidth) + '\n';
  }
  
  text += separator + '\n';
  text += '\n';
  text += centerText('Terima kasih!', paperWidth) + '\n';
  
  return text;
}

/**
 * Center text within a given width
 */
function centerText(text: string, width: number): string {
  if (text.length >= width) return text.substring(0, width);
  const padding = Math.floor((width - text.length) / 2);
  return ' '.repeat(padding) + text;
}

/**
 * Right-align value with label on the left
 */
function rightAlignText(label: string, value: string, width: number): string {
  const spaces = width - label.length - value.length;
  return label + ' '.repeat(Math.max(1, spaces)) + value;
}

/**
 * Generate receipt as HTML for preview/export
 */
export function generateReceiptHtml(data: ReceiptData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: 'Courier New', monospace;
      font-size: 12px;
      max-width: 300px;
      margin: 0 auto;
      padding: 10px;
      background: #fff;
    }
    .center { text-align: center; }
    .right { text-align: right; }
    .bold { font-weight: bold; }
    .separator { border-top: 1px dashed #000; margin: 8px 0; }
    .item-row { display: flex; justify-content: space-between; }
    .store-name { font-size: 16px; font-weight: bold; margin-bottom: 4px; }
    h1, h2, h3, p { margin: 4px 0; }
  </style>
</head>
<body>
  <div class="center">
    <div class="store-name">${data.storeName}</div>
    ${data.storeAddress ? `<p>${data.storeAddress}</p>` : ''}
    ${data.storePhone ? `<p>Telp: ${data.storePhone}</p>` : ''}
  </div>
  
  <div class="separator"></div>
  
  <p>No: ${data.transactionNumber}</p>
  <p>Tgl: ${formatDateTime(data.date)}</p>
  ${data.cashierName ? `<p>Kasir: ${data.cashierName}</p>` : ''}
  
  <div class="separator"></div>
  
  ${data.items.map(item => `
    <p>${item.productName}</p>
    <div class="item-row">
      <span>${item.quantity} x ${formatCurrency(item.price)}</span>
      <span>${formatCurrency(item.subtotal)}</span>
    </div>
  `).join('')}
  
  <div class="separator"></div>
  
  <div class="item-row">
    <span>Subtotal:</span>
    <span>${formatCurrency(data.subtotal)}</span>
  </div>
  ${data.tax && data.tax > 0 ? `
    <div class="item-row">
      <span>PPN:</span>
      <span>${formatCurrency(data.tax)}</span>
    </div>
  ` : ''}
  ${data.discount && data.discount > 0 ? `
    <div class="item-row">
      <span>Diskon:</span>
      <span>-${formatCurrency(data.discount)}</span>
    </div>
  ` : ''}
  <div class="item-row bold">
    <span>TOTAL:</span>
    <span>${formatCurrency(data.total)}</span>
  </div>
  
  <div class="separator"></div>
  
  <div class="item-row">
    <span>${data.paymentMethod}:</span>
    <span>${formatCurrency(data.amountPaid)}</span>
  </div>
  ${data.change && data.change > 0 ? `
    <div class="item-row">
      <span>Kembalian:</span>
      <span>${formatCurrency(data.change)}</span>
    </div>
  ` : ''}
  
  <div class="separator"></div>
  
  <p class="center">Terima kasih!</p>
</body>
</html>
  `;
}
