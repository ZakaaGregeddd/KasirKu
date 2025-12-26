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
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';

import { Card, Button, Input, Toggle } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSettingsStore } from '@/stores';

export default function TokoScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const { store, updateStoreSettings } = useSettingsStore();
  const [name, setName] = useState(store.name);
  const [address, setAddress] = useState(store.address);
  const [phone, setPhone] = useState(store.phone || '');
  const [logoUri, setLogoUri] = useState(store.logoUri);
  const [taxEnabled, setTaxEnabled] = useState(store.taxEnabled);
  const [taxRate, setTaxRate] = useState(store.taxRate.toString());

  const handlePickLogo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setLogoUri(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Nama toko harus diisi');
      return;
    }

    updateStoreSettings({
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim() || undefined,
      logoUri,
      taxEnabled,
      taxRate: parseInt(taxRate) || 10,
    });

    Alert.alert('Berhasil', 'Pengaturan toko berhasil disimpan');
    router.back();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Informasi Toko</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo */}
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Logo Toko</Text>
          <TouchableOpacity onPress={handlePickLogo} style={styles.logoContainer}>
            {logoUri ? (
              <Image source={{ uri: logoUri }} style={styles.logo} contentFit="cover" />
            ) : (
              <View style={[styles.logoPlaceholder, { backgroundColor: colors.background }]}>
                <Ionicons name="storefront-outline" size={48} color={colors.textSecondary} />
                <Text style={[styles.logoText, { color: colors.textSecondary }]}>
                  Tambah Logo
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </Card>

        {/* Store Info */}
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Informasi Dasar</Text>
          
          <Input
            label="Nama Toko"
            value={name}
            onChangeText={setName}
            placeholder="Masukkan nama toko"
            containerStyle={styles.inputContainer}
          />
          
          <Input
            label="Alamat"
            value={address}
            onChangeText={setAddress}
            placeholder="Masukkan alamat toko"
            multiline
            numberOfLines={2}
            containerStyle={styles.inputContainer}
          />
          
          <Input
            label="Nomor Telepon (Opsional)"
            value={phone}
            onChangeText={setPhone}
            placeholder="08xxxxxxxxxx"
            keyboardType="phone-pad"
            containerStyle={styles.inputContainer}
          />
        </Card>

        {/* Tax Settings */}
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Pengaturan Pajak</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Aktifkan PPN</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                Tambahkan pajak pada setiap transaksi
              </Text>
            </View>
            <Toggle
              value={taxEnabled}
              onValueChange={setTaxEnabled}
            />
          </View>
          
          {taxEnabled && (
            <>
              <View style={[styles.separator, { backgroundColor: colors.border }]} />
              <Input
                label="Persentase PPN (%)"
                value={taxRate}
                onChangeText={(text: string) => setTaxRate(text.replace(/[^0-9]/g, ''))}
                placeholder="10"
                keyboardType="numeric"
                suffix={<Text style={{ color: colors.textSecondary }}>%</Text>}
                containerStyle={styles.inputContainer}
              />
            </>
          )}
        </Card>
      </ScrollView>

      {/* Save Button */}
      <View style={[styles.bottomButton, { backgroundColor: colors.surface }]}>
        <Button
          title="Simpan Perubahan"
          onPress={handleSave}
          fullWidth
          size="lg"
          icon={<Ionicons name="checkmark" size={20} color="#fff" style={{ marginRight: 4 }} />}
        />
      </View>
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
    paddingBottom: 100,
  },
  section: {
    padding: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.xl,
  },
  logoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#ddd',
  },
  logoText: {
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  inputContainer: {
    marginBottom: Spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingLabel: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  separator: {
    height: 1,
    marginVertical: Spacing.md,
  },
  bottomButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
});
