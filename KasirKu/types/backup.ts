// Backup types

export type BackupStatus = 'success' | 'failed' | 'in_progress';

export interface BackupHistory {
  id: string;
  status: BackupStatus;
  sizeInMB: number;
  timestamp: Date;
  errorMessage?: string;
}

export interface BackupSettings {
  isAutoBackupEnabled: boolean;
  autoBackupTime: string; // "00:00" format
  deleteOldHistory: boolean;
  deleteAfterDays: number;
  connectedEmail?: string;
  lastBackupDate?: Date;
  lastBackupSize?: string;
}

export interface GoogleAccount {
  email: string;
  name?: string;
  displayName?: string;
  photoUrl?: string;
}
