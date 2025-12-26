// Printer types

export type PrinterConnectionType = 'bluetooth' | 'usb';
export type PaperSize = '58mm' | '80mm';

export interface PrinterDevice {
  id: string;
  name: string;
  address?: string;
  type: PrinterConnectionType;
  status: 'connected' | 'disconnected' | 'connecting';
}

export interface PrinterSettings {
  connectionType: PrinterConnectionType;
  connectedDevice?: PrinterDevice;
  paperSize: PaperSize;
  showLogo: boolean;
  showAddress: boolean;
  footerMessage: string;
}

export interface ReceiptItem {
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface ReceiptData {
  storeName: string;
  storeAddress?: string;
  storePhone?: string;
  storeLogo?: string;
  transactionNumber: string;
  cashierName?: string;
  items: ReceiptItem[];
  subtotal: number;
  tax?: number;
  discount?: number;
  total: number;
  paymentMethod: string;
  amountPaid: number;
  change?: number;
  date: Date;
  footerMessage?: string;
}
