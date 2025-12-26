import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  StoreSettings, 
  PrinterSettings, 
  BackupSettings,
  DEFAULT_STORE_SETTINGS 
} from '@/types';

interface SettingsState {
  // Store settings
  store: StoreSettings;
  
  // Printer settings
  printer: PrinterSettings;
  
  // Backup settings
  backup: BackupSettings;
  
  // Actions
  updateStoreSettings: (settings: Partial<StoreSettings>) => void;
  updatePrinterSettings: (settings: Partial<PrinterSettings>) => void;
  updateBackupSettings: (settings: Partial<BackupSettings>) => void;
  resetSettings: () => void;
}

const DEFAULT_PRINTER_SETTINGS: PrinterSettings = {
  connectionType: 'bluetooth',
  connectedDevice: undefined,
  paperSize: '58mm',
  showLogo: true,
  showAddress: true,
  footerMessage: 'Terima kasih telah berbelanja!',
};

const DEFAULT_BACKUP_SETTINGS: BackupSettings = {
  isAutoBackupEnabled: false,
  autoBackupTime: '00:00',
  deleteOldHistory: false,
  deleteAfterDays: 30,
  connectedEmail: undefined,
  lastBackupDate: undefined,
  lastBackupSize: undefined,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      store: DEFAULT_STORE_SETTINGS,
      printer: DEFAULT_PRINTER_SETTINGS,
      backup: DEFAULT_BACKUP_SETTINGS,
      
      updateStoreSettings: (settings) => {
        set((state) => ({
          store: { ...state.store, ...settings },
        }));
      },
      
      updatePrinterSettings: (settings) => {
        set((state) => ({
          printer: { ...state.printer, ...settings },
        }));
      },
      
      updateBackupSettings: (settings) => {
        set((state) => ({
          backup: { ...state.backup, ...settings },
        }));
      },
      
      resetSettings: () => {
        set({
          store: DEFAULT_STORE_SETTINGS,
          printer: DEFAULT_PRINTER_SETTINGS,
          backup: DEFAULT_BACKUP_SETTINGS,
        });
      },
    }),
    {
      name: 'kasirku-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
