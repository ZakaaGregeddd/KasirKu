// Printer service for thermal receipt printing
// Supports Bluetooth and USB connections
// Uses ESC/POS commands for thermal printers

import { PrinterDevice, PrinterSettings, ReceiptData } from '@/types';

// ESC/POS Commands
const ESC = '\x1B';
const GS = '\x1D';

const Commands = {
  // Initialize printer
  INIT: ESC + '@',
  
  // Text alignment
  ALIGN_LEFT: ESC + 'a' + '\x00',
  ALIGN_CENTER: ESC + 'a' + '\x01',
  ALIGN_RIGHT: ESC + 'a' + '\x02',
  
  // Text style
  BOLD_ON: ESC + 'E' + '\x01',
  BOLD_OFF: ESC + 'E' + '\x00',
  UNDERLINE_ON: ESC + '-' + '\x01',
  UNDERLINE_OFF: ESC + '-' + '\x00',
  
  // Font size
  NORMAL_SIZE: GS + '!' + '\x00',
  DOUBLE_HEIGHT: GS + '!' + '\x01',
  DOUBLE_WIDTH: GS + '!' + '\x10',
  DOUBLE_SIZE: GS + '!' + '\x11',
  
  // Paper handling
  FEED_LINE: ESC + 'd' + '\x01',
  FEED_PAPER: ESC + 'd' + '\x05',
  CUT_PAPER: GS + 'V' + '\x00',
  PARTIAL_CUT: GS + 'V' + '\x01',
  
  // Character set
  CHARSET_PC437: ESC + 't' + '\x00',
  CHARSET_KATAKANA: ESC + 't' + '\x01',
};

class PrinterService {
  private connectedDevice: PrinterDevice | null = null;
  private settings: PrinterSettings | null = null;

  /**
   * Scan for available Bluetooth devices
   */
  async scanBluetoothDevices(): Promise<PrinterDevice[]> {
    // TODO: Implement actual Bluetooth scanning using react-native-bluetooth-escpos-printer
    // or similar library
    console.log('Scanning for Bluetooth devices...');
    
    // Mock response for now
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { id: '1', name: 'EP-5802AI', type: 'bluetooth', status: 'disconnected' },
          { id: '2', name: 'XP-58IIH', type: 'bluetooth', status: 'disconnected' },
        ]);
      }, 2000);
    });
  }

  /**
   * Connect to a printer device
   */
  async connect(device: PrinterDevice): Promise<boolean> {
    console.log(`Connecting to ${device.name}...`);
    
    // TODO: Implement actual Bluetooth/USB connection
    // For Bluetooth:
    // - BluetoothManager.connect(device.id)
    // For USB:
    // - UsbManager.connect(device.id)
    
    return new Promise((resolve) => {
      setTimeout(() => {
        this.connectedDevice = { ...device, status: 'connected' };
        resolve(true);
      }, 1000);
    });
  }

  /**
   * Disconnect from current printer
   */
  async disconnect(): Promise<void> {
    if (this.connectedDevice) {
      console.log(`Disconnecting from ${this.connectedDevice.name}...`);
      // TODO: Implement actual disconnection
      this.connectedDevice = null;
    }
  }

  /**
   * Check if printer is connected
   */
  isConnected(): boolean {
    return this.connectedDevice !== null && this.connectedDevice.status === 'connected';
  }

  /**
   * Get connected device info
   */
  getConnectedDevice(): PrinterDevice | null {
    return this.connectedDevice;
  }

  /**
   * Set printer settings
   */
  setSettings(settings: PrinterSettings): void {
    this.settings = settings;
  }

  /**
   * Print a test page
   */
  async printTestPage(): Promise<boolean> {
    if (!this.isConnected()) {
      throw new Error('Printer not connected');
    }

    const commands = this.generateTestPageCommands();
    return this.sendToPrinter(commands);
  }

  /**
   * Print a receipt
   */
  async printReceipt(data: ReceiptData): Promise<boolean> {
    if (!this.isConnected()) {
      throw new Error('Printer not connected');
    }

    const commands = this.generateReceiptCommands(data);
    return this.sendToPrinter(commands);
  }

  /**
   * Generate ESC/POS commands for test page
   */
  private generateTestPageCommands(): string {
    let commands = '';
    
    commands += Commands.INIT;
    commands += Commands.ALIGN_CENTER;
    commands += Commands.DOUBLE_SIZE;
    commands += 'TEST PRINT\n';
    commands += Commands.NORMAL_SIZE;
    commands += '\n';
    commands += '================================\n';
    commands += 'Printer connected successfully!\n';
    commands += new Date().toLocaleString('id-ID') + '\n';
    commands += '================================\n';
    commands += Commands.FEED_PAPER;
    commands += Commands.PARTIAL_CUT;
    
    return commands;
  }

  /**
   * Generate ESC/POS commands for receipt
   */
  private generateReceiptCommands(data: ReceiptData): string {
    let commands = '';
    const paperWidth = this.settings?.paperSize === '80mm' ? 48 : 32;
    const separator = '='.repeat(paperWidth);
    const lineSeparator = '-'.repeat(paperWidth);
    
    commands += Commands.INIT;
    commands += Commands.CHARSET_PC437;
    
    // Header - Store Info
    commands += Commands.ALIGN_CENTER;
    
    if (this.settings?.showLogo) {
      // TODO: Print logo bitmap
    }
    
    commands += Commands.DOUBLE_SIZE;
    commands += data.storeName + '\n';
    commands += Commands.NORMAL_SIZE;
    
    if (this.settings?.showAddress && data.storeAddress) {
      commands += data.storeAddress + '\n';
    }
    
    if (data.storePhone) {
      commands += 'Telp: ' + data.storePhone + '\n';
    }
    
    commands += separator + '\n';
    
    // Transaction Info
    commands += Commands.ALIGN_LEFT;
    commands += 'No: ' + data.transactionNumber + '\n';
    commands += 'Tgl: ' + new Date(data.date).toLocaleString('id-ID') + '\n';
    if (data.cashierName) {
      commands += 'Kasir: ' + data.cashierName + '\n';
    }
    
    commands += lineSeparator + '\n';
    
    // Items
    for (const item of data.items) {
      const itemName = item.productName.length > paperWidth - 10
        ? item.productName.substring(0, paperWidth - 13) + '...'
        : item.productName;
      
      commands += itemName + '\n';
      commands += `  ${item.quantity} x ${this.formatCurrency(item.price)}`;
      const subtotal = this.formatCurrency(item.subtotal);
      const spaces = paperWidth - subtotal.length - `  ${item.quantity} x ${this.formatCurrency(item.price)}`.length;
      commands += ' '.repeat(Math.max(1, spaces)) + subtotal + '\n';
    }
    
    commands += lineSeparator + '\n';
    
    // Totals
    commands += this.rightAlignLine('Subtotal:', this.formatCurrency(data.subtotal), paperWidth);
    
    if (data.tax && data.tax > 0) {
      commands += this.rightAlignLine('PPN:', this.formatCurrency(data.tax), paperWidth);
    }
    
    if (data.discount && data.discount > 0) {
      commands += this.rightAlignLine('Diskon:', '-' + this.formatCurrency(data.discount), paperWidth);
    }
    
    commands += Commands.BOLD_ON;
    commands += this.rightAlignLine('TOTAL:', this.formatCurrency(data.total), paperWidth);
    commands += Commands.BOLD_OFF;
    
    commands += lineSeparator + '\n';
    
    // Payment Info
    commands += this.rightAlignLine(data.paymentMethod + ':', this.formatCurrency(data.amountPaid), paperWidth);
    
    if (data.change && data.change > 0) {
      commands += this.rightAlignLine('Kembalian:', this.formatCurrency(data.change), paperWidth);
    }
    
    commands += separator + '\n';
    
    // Footer
    commands += Commands.ALIGN_CENTER;
    commands += '\n';
    commands += (this.settings?.footerMessage || 'Terima kasih!') + '\n';
    commands += '\n';
    
    commands += Commands.FEED_PAPER;
    commands += Commands.PARTIAL_CUT;
    
    return commands;
  }

  /**
   * Helper to right-align a value on a line
   */
  private rightAlignLine(label: string, value: string, width: number): string {
    const spaces = width - label.length - value.length;
    return label + ' '.repeat(Math.max(1, spaces)) + value + '\n';
  }

  /**
   * Format currency for receipt
   */
  private formatCurrency(amount: number): string {
    return 'Rp ' + amount.toLocaleString('id-ID');
  }

  /**
   * Send commands to printer
   */
  private async sendToPrinter(commands: string): Promise<boolean> {
    // TODO: Implement actual sending to printer
    // For Bluetooth:
    // - BluetoothEscposPrinter.printText(commands, {})
    // For USB:
    // - UsbPrinter.write(commands)
    
    console.log('Sending to printer:', commands);
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(true);
      }, 500);
    });
  }
}

// Singleton instance
export const printerService = new PrinterService();
export default printerService;
