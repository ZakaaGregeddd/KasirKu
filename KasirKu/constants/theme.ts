/**
 * KasirKu Theme Configuration
 * Colors and fonts for the POS application
 */

import { Platform } from 'react-native';

// Primary color from HTML templates
export const primaryColor = '#2b8cee';

export const Colors = {
  primary: '#2b8cee',
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  
  light: {
    text: '#111418',
    textSecondary: '#617589',
    background: '#f6f7f8',
    surface: '#ffffff',
    border: '#dbe0e6',
    tint: '#2b8cee',
    icon: '#617589',
    tabIconDefault: '#617589',
    tabIconSelected: '#2b8cee',
  },
  dark: {
    text: '#ffffff',
    textSecondary: '#9ba8b8',
    background: '#101922',
    surface: '#1a2632',
    border: '#2d3a47',
    tint: '#2b8cee',
    icon: '#9ba8b8',
    tabIconDefault: '#9ba8b8',
    tabIconSelected: '#2b8cee',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
};

export const FontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "'SF Mono', 'Consolas', 'Liberation Mono', Menlo, Courier, monospace",
  },
});
