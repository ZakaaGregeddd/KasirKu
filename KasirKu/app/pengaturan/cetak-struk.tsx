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
import { Image } from 'expo-image';

import { Card, Button, Toggle, SegmentedControl, Input, Chip } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSettingsStore } from '@/stores';
import { PrinterConnectionType, PaperSize, PrinterDevice } from '@/types';

export default function CetakStrukScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const { printer, updatePrinterSettings } = useSettingsStore();
  const [isScanning, setIsScanning] = useState(false);
  const [foundDevices, setFoundDevices] = useState<PrinterDevice[]>([]);

  const handleConnectionTypeChange = (value: string) => {
    updatePrinterSettings({ connectionType: value as PrinterConnectionType });
  };

  const handleScanDevices = async () => {
    setIsScanning(true);
    // TODO: Implement actual Bluetooth/USB device scanning
    setTimeout(() => {
      setFoundDevices([
        { id: '1', name: 'EP-5802AI', type: 'bluetooth', status: 'disconnected' },
        { id: '2', name: 'XP-58IIH', type: 'bluetooth', status: 'disconnected' },
      ]);
      setIsScanning(false);
    }, 2000);
  };

  const handleConnectDevice = (device: PrinterDevice) => {
    // TODO: Implement actual device connection
    updatePrinterSettings({
      connectedDevice: { ...device, status: 'connected' },
    });
    setFoundDevices([]);
    Alert.alert('Berhasil', `Terhubung ke ${device.name}`);
  };

  const handleDisconnect = () => {
    Alert.alert(
      'Putuskan Koneksi',
      `Yakin ingin memutuskan koneksi dengan ${printer.connectedDevice?.name}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Putuskan',
          style: 'destructive',
          onPress: () => updatePrinterSettings({ connectedDevice: undefined }),
        },
      ]
    );
  };

  const handleTestPrint = () => {
    if (!printer.connectedDevice) {
      Alert.alert('Error', 'Hubungkan printer terlebih dahulu');
      return;
    }
    // TODO: Implement test print
    Alert.alert('Test Print', 'Mengirim test print ke printer...');
  };

  const handleExportImage = () => {
    Alert.alert('Ekspor Gambar', 'Fitur ekspor struk sebagai gambar akan segera tersedia');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Pengaturan Cetak Struk</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Connection Type */}
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Koneksi Printer</Text>
          
          <SegmentedControl
            options={[
              { value: 'bluetooth', label: 'Bluetooth' },
              { value: 'usb', label: 'Kabel USB' },
            ]}
            selectedValue={printer.connectionType}
            onValueChange={handleConnectionTypeChange}
            style={styles.segmentedControl}
          />

          {/* Connected Device */}
          {printer.connectedDevice ? (
            <View style={[styles.connectedDevice, { backgroundColor: colors.background }]}>
              <View style={[styles.deviceIcon, { backgroundColor: Colors.success + '20' }]}>
                <Ionicons name="print" size={24} color={Colors.success} />
              </View>
              <View style={styles.deviceInfo}>
                <Text style={[styles.deviceName, { color: colors.text }]}>
                  {printer.connectedDevice.name}
                </Text>
                <View style={styles.deviceStatus}>
                  <View style={[styles.statusDot, { backgroundColor: Colors.success }]} />
                  <Text style={[styles.statusText, { color: Colors.success }]}>
                    Terhubung
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={handleDisconnect}>
                <Ionicons name="close-circle" size={24} color={Colors.error} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.noDevice}>
              <Text style={[styles.noDeviceText, { color: colors.textSecondary }]}>
                Tidak ada printer terhubung
              </Text>
            </View>
          )}

          <Button
            title={isScanning ? 'Memindai...' : 'Pindai Perangkat'}
            onPress={handleScanDevices}
            variant="secondary"
            fullWidth
            loading={isScanning}
            icon={<Ionicons name="bluetooth" size={18} color={Colors.primary} style={{ marginRight: 8 }} />}
            style={styles.scanButton}
          />

          {/* Found Devices */}
          {foundDevices.length > 0 && (
            <View style={styles.foundDevices}>
              <Text style={[styles.foundTitle, { color: colors.textSecondary }]}>
                Perangkat Ditemukan
              </Text>
              {foundDevices.map((device) => (
                <TouchableOpacity
                  key={device.id}
                  style={[styles.foundDevice, { borderColor: colors.border }]}
                  onPress={() => handleConnectDevice(device)}
                >
                  <Ionicons name="print-outline" size={20} color={colors.text} />
                  <Text style={[styles.foundDeviceName, { color: colors.text }]}>
                    {device.name}
                  </Text>
                  <Ionicons name="add-circle" size={24} color={Colors.primary} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </Card>

        {/* Receipt Preview */}
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Preview Struk</Text>
          
          <View style={[styles.receiptPreview, { backgroundColor: colors.background }]}>
            <View style={styles.receiptContent}>
              <Text style={styles.receiptText}>================================</Text>
              <Text style={styles.receiptText}>        TOKO SAYA</Text>
              <Text style={styles.receiptText}>   Jl. Contoh No. 123</Text>
              <Text style={styles.receiptText}>================================</Text>
              <Text style={styles.receiptText}>Item 1          x1    Rp 10.000</Text>
              <Text style={styles.receiptText}>Item 2          x2    Rp 25.000</Text>
              <Text style={styles.receiptText}>--------------------------------</Text>
              <Text style={styles.receiptText}>TOTAL               Rp 35.000</Text>
              <Text style={styles.receiptText}>================================</Text>
              <Text style={styles.receiptText}>   Terima kasih!</Text>
            </View>
          </View>
          
          <Button
            title="Lihat Full Preview"
            onPress={() => {}}
            variant="ghost"
            size="sm"
            style={styles.previewButton}
          />
        </Card>

        {/* Customization */}
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Kustomisasi</Text>
          
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Tampilkan Logo Toko</Text>
            <Toggle
              value={printer.showLogo}
              onValueChange={(value: boolean) => updatePrinterSettings({ showLogo: value })}
            />
          </View>
          
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Tampilkan Alamat</Text>
            <Toggle
              value={printer.showAddress}
              onValueChange={(value: boolean) => updatePrinterSettings({ showAddress: value })}
            />
          </View>
          
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          
          <View style={styles.paperSizeRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Ukuran Kertas</Text>
            <View style={styles.paperSizeOptions}>
              <Chip
                label="58mm"
                selected={printer.paperSize === '58mm'}
                onPress={() => updatePrinterSettings({ paperSize: '58mm' })}
              />
              <Chip
                label="80mm"
                selected={printer.paperSize === '80mm'}
                onPress={() => updatePrinterSettings({ paperSize: '80mm' })}
              />
            </View>
          </View>
          
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          
          <Input
            label="Pesan Footer"
            value={printer.footerMessage}
            onChangeText={(text: string) => updatePrinterSettings({ footerMessage: text })}
            placeholder="Terima kasih telah berbelanja!"
            containerStyle={styles.footerInput}
          />
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Uji Cetak"
            onPress={handleTestPrint}
            variant="secondary"
            style={styles.actionButton}
            icon={<Ionicons name="print-outline" size={18} color={Colors.primary} style={{ marginRight: 8 }} />}
          />
          <Button
            title="Ekspor Gambar"
            onPress={handleExportImage}
            variant="secondary"
            style={styles.actionButton}
            icon={<Ionicons name="image-outline" size={18} color={Colors.primary} style={{ marginRight: 8 }} />}
          />
        </View>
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
    paddingBottom: Spacing.xxxl,
  },
  section: {
    padding: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  segmentedControl: {
    marginBottom: Spacing.lg,
  },
  connectedDevice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  deviceIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  deviceName: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  deviceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  statusText: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  noDevice: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  noDeviceText: {
    fontSize: FontSize.md,
  },
  scanButton: {
    marginTop: Spacing.sm,
  },
  foundDevices: {
    marginTop: Spacing.lg,
  },
  foundTitle: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
  foundDevice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  foundDeviceName: {
    flex: 1,
    fontSize: FontSize.md,
  },
  receiptPreview: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  receiptContent: {
    alignItems: 'center',
  },
  receiptText: {
    fontFamily: 'monospace',
    fontSize: 10,
    lineHeight: 14,
    color: '#333',
  },
  previewButton: {
    marginTop: Spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  settingLabel: {
    fontSize: FontSize.md,
  },
  separator: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  paperSizeRow: {
    paddingVertical: Spacing.sm,
  },
  paperSizeOptions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  footerInput: {
    marginTop: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
  },
});
