// Services index - re-export all services
export { initDatabase } from './database/init';
export * from './database/products';
export * from './database/transactions';
export { printerService } from './printer';
export { generateReceiptData, generateReceiptText, generateReceiptHtml } from './printer/receipt-generator';
export { googleDriveService } from './backup';
