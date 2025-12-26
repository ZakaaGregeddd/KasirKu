import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { Card } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface MenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress: () => void;
  iconColor?: string;
}

function MenuItem({ icon, title, subtitle, onPress, iconColor }: MenuItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuItem}>
        <View style={[styles.menuIcon, { backgroundColor: (iconColor || Colors.primary) + '15' }]}>
          <Ionicons name={icon} size={22} color={iconColor || Colors.primary} />
        </View>
        <View style={styles.menuContent}>
          <Text style={[styles.menuTitle, { color: colors.text }]}>{title}</Text>
          {subtitle && (
            <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );
}

export default function LainnyaScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Pengaturan</Text>
        </View>

        {/* Store Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            PENGATURAN TOKO
          </Text>
          <Card padding="none">
            <MenuItem
              icon="storefront-outline"
              title="Informasi Toko"
              subtitle="Nama, alamat, logo toko"
              onPress={() => router.push('/pengaturan/toko')}
            />
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <MenuItem
              icon="calculator-outline"
              title="Pajak & Diskon"
              subtitle="Pengaturan PPN dan diskon"
              onPress={() => router.push('/pengaturan/pajak')}
            />
          </Card>
        </View>

        {/* Device Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            PERANGKAT
          </Text>
          <Card padding="none">
            <MenuItem
              icon="print-outline"
              title="Pengaturan Printer"
              subtitle="Koneksi printer struk"
              onPress={() => router.push('/pengaturan/cetak-struk')}
            />
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <MenuItem
              icon="barcode-outline"
              title="Scanner Barcode"
              subtitle="Pengaturan kamera scanner"
              onPress={() => router.push('/pengaturan/scanner')}
            />
          </Card>
        </View>

        {/* Data Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            DATA & BACKUP
          </Text>
          <Card padding="none">
            <MenuItem
              icon="cloud-upload-outline"
              title="Backup Data"
              subtitle="Cadangkan ke Google Drive"
              onPress={() => router.push('/pengaturan/backup')}
              iconColor={Colors.info}
            />
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <MenuItem
              icon="download-outline"
              title="Ekspor Data"
              subtitle="Ekspor laporan Excel/PDF"
              onPress={() => router.push('/pengaturan/ekspor')}
              iconColor={Colors.success}
            />
          </Card>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            TENTANG APLIKASI
          </Text>
          <Card padding="none">
            <MenuItem
              icon="information-circle-outline"
              title="Tentang KasirKu"
              subtitle="Versi 1.0.0"
              onPress={() => {}}
            />
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <MenuItem
              icon="help-circle-outline"
              title="Bantuan"
              subtitle="FAQ dan panduan penggunaan"
              onPress={() => {}}
            />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  header: {
    padding: Spacing.lg,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
  },
  section: {
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  menuTitle: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  menuSubtitle: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  separator: {
    height: 1,
    marginLeft: Spacing.md + 40 + Spacing.md,
  },
});
