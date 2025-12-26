// Store/Business settings types

export interface StoreSettings {
  name: string;
  address: string;
  phone?: string;
  logoUri?: string;
  taxRate: number; // percentage (e.g., 10 for 10%)
  taxEnabled: boolean;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  name: 'Toko Saya',
  address: 'Jl. Contoh No. 123',
  phone: '',
  logoUri: undefined,
  taxRate: 10,
  taxEnabled: false,
};
