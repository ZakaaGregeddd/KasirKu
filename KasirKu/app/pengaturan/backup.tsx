import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { Card, Button, Toggle } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSettingsStore } from '@/stores';
import { formatDate, getRelativeTime } from '@/utils';
import { BackupHistory } from '@/types';

// Mock backup history for demo
const MOCK_HISTORY: BackupHistory[] = [
  { id: '1', status: 'success', sizeInMB: 12, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) },
  { id: '2', status: 'success', sizeInMB: 11.8, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26) },
  { id: '3', status: 'failed', sizeInMB: 0, timestamp: new Date(Date.now() - 1000 * 60 * 60 * 50), errorMessage: 'Connection failed' },
];

export default function BackupScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const { backup, updateBackupSettings } = useSettingsStore();
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [history] = useState<BackupHistory[]>(MOCK_HISTORY);

  const handleBackupNow = async () => {
    if (!backup.connectedEmail) {
      Alert.alert(
        'Akun Belum Terhubung',
        'Hubungkan akun Google terlebih dahulu untuk backup data',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Hubungkan', onPress: handleConnectGoogle },
        ]
      );
      return;
    }

    setIsBackingUp(true);
    // TODO: Implement actual Google Drive backup
    setTimeout(() => {
      setIsBackingUp(false);
      updateBackupSettings({
        lastBackupDate: new Date(),
        lastBackupSize: '12 MB',
      });
      Alert.alert('Berhasil', 'Data berhasil dicadangkan ke Google Drive');
    }, 2000);
  };

  const handleConnectGoogle = async () => {
    // TODO: Implement Google Sign-In
    Alert.alert(
      'Google Sign-In',
      'Fitur ini memerlukan development build. Jalankan "npm run build:dev:android" untuk membuat APK development.',
      [{ text: 'OK' }]
    );
  };

  const handleManageAccount = () => {
    Alert.alert(
      'Kelola Akun',
      'Pilih aksi:',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Putuskan Koneksi', 
          style: 'destructive',
          onPress: () => updateBackupSettings({ connectedEmail: undefined }),
        },
      ]
    );
  };

  const lastSyncText = backup.lastBackupDate
    ? getRelativeTime(new Date(backup.lastBackupDate))
    : 'Belum pernah backup';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Backup Data</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: Colors.primary }]}>
          <View style={styles.statusIcon}>
            <Ionicons name="cloud-done" size={48} color="#fff" />
          </View>
          <Text style={styles.statusTitle}>Data Anda Aman</Text>
          <Text style={styles.statusSubtitle}>Sinkronisasi terakhir: {lastSyncText}</Text>
        </View>

        {/* Backup Button */}
        <Button
          title="Backup Sekarang"
          onPress={handleBackupNow}
          fullWidth
          size="lg"
          loading={isBackingUp}
          icon={<Ionicons name="cloud-upload-outline" size={20} color="#fff" style={{ marginRight: 8 }} />}
          style={styles.backupButton}
        />

        {/* Connected Account */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Akun Terhubung</Text>
          </View>
          
          {backup.connectedEmail ? (
            <View style={styles.accountCard}>
              <View style={[styles.accountAvatar, { backgroundColor: Colors.primary }]}>
                <Ionicons name="person" size={24} color="#fff" />
              </View>
              <View style={styles.accountInfo}>
                <Text style={[styles.accountEmail, { color: colors.text }]}>
                  {backup.connectedEmail}
                </Text>
                <View style={styles.driveLabel}>
                  <Ionicons name="logo-google" size={14} color={colors.textSecondary} />
                  <Text style={[styles.driveLabelText, { color: colors.textSecondary }]}>
                    Google Drive
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={handleManageAccount}>
                <Text style={[styles.manageText, { color: Colors.primary }]}>Kelola</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.connectButton, { borderColor: colors.border }]}
              onPress={handleConnectGoogle}
            >
              <Ionicons name="logo-google" size={24} color={colors.text} />
              <Text style={[styles.connectText, { color: colors.text }]}>
                Hubungkan dengan Google
              </Text>
            </TouchableOpacity>
          )}
        </Card>

        {/* Settings */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Pengaturan</Text>
          </View>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>Auto Backup</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                Backup otomatis setiap hari pukul 00:00
              </Text>
            </View>
            <Toggle
              value={backup.isAutoBackupEnabled}
              onValueChange={(value: boolean) => updateBackupSettings({ isAutoBackupEnabled: value })}
            />
          </View>
          
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>Hapus Riwayat Lama</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                Otomatis hapus riwayat lebih dari 30 hari
              </Text>
            </View>
            <Toggle
              value={backup.deleteOldHistory}
              onValueChange={(value: boolean) => updateBackupSettings({ deleteOldHistory: value })}
            />
          </View>
        </Card>

        {/* Backup History */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Riwayat Backup</Text>
          </View>
          
          {history.map((item, index) => (
            <View key={item.id}>
              {index > 0 && <View style={[styles.separator, { backgroundColor: colors.border }]} />}
              <View style={styles.historyItem}>
                <View
                  style={[
                    styles.historyDot,
                    { backgroundColor: item.status === 'success' ? Colors.success : Colors.error },
                  ]}
                />
                <View style={styles.historyInfo}>
                  <Text style={[styles.historyDate, { color: colors.text }]}>
                    {formatDate(item.timestamp)}
                  </Text>
                  <Text style={[styles.historyStatus, { color: colors.textSecondary }]}>
                    {item.status === 'success'
                      ? `Berhasil • ${item.sizeInMB} MB`
                      : `Gagal • ${item.errorMessage}`}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  statusCard: {
    alignItems: 'center' as const,
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
  },
  statusIcon: {
    marginBottom: Spacing.md,
  },
  statusTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: '#fff',
    marginBottom: Spacing.xs,
  },
  statusSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  backupButton: {
    marginTop: -Spacing.sm,
  },
  section: {
    padding: Spacing.md,
  },
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountAvatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  accountEmail: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  driveLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: 2,
  },
  driveLabelText: {
    fontSize: FontSize.sm,
  },
  manageText: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  connectText: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  settingInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingTitle: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  separator: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  historyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.md,
  },
  historyInfo: {
    flex: 1,
  },
  historyDate: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  historyStatus: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
});
