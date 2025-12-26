import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';

import { Card, Button, Input, QuantityStepper } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { createProduct } from '@/services/database';
import { ProductCategory, PRODUCT_CATEGORIES } from '@/types';

export default function TambahProdukScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>('lainnya');
  const [barcode, setBarcode] = useState('');
  const [stock, setStock] = useState(0);
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleScanBarcode = () => {
    router.push('/transaksi/scan?mode=input');
  };

  const handleReset = () => {
    setName('');
    setPrice('');
    setCategory('lainnya');
    setBarcode('');
    setStock(0);
    setImageUri(undefined);
    setDescription('');
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Nama produk harus diisi');
      return;
    }
    if (!price || parseInt(price) <= 0) {
      Alert.alert('Error', 'Harga produk harus lebih dari 0');
      return;
    }

    setLoading(true);
    try {
      await createProduct({
        name: name.trim(),
        price: parseInt(price),
        category,
        barcode: barcode.trim() || undefined,
        stock,
        imageUri,
        description: description.trim() || undefined,
      });
      Alert.alert('Berhasil', 'Produk berhasil ditambahkan', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan produk');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Tambah Produk</Text>
        <TouchableOpacity onPress={handleReset}>
          <Text style={[styles.resetText, { color: Colors.primary }]}>Reset</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Image Upload */}
          <TouchableOpacity onPress={handlePickImage} activeOpacity={0.7}>
            <View style={[styles.imageUpload, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.uploadedImage} contentFit="cover" />
              ) : (
                <>
                  <Ionicons name="camera-outline" size={48} color={colors.textSecondary} />
                  <Text style={[styles.uploadText, { color: colors.textSecondary }]}>
                    Tambah Foto Produk
                  </Text>
                </>
              )}
            </View>
          </TouchableOpacity>

          {/* Basic Info */}
          <Card style={styles.formSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Informasi Dasar</Text>
            
            <Input
              label="Nama Produk"
              value={name}
              onChangeText={setName}
              placeholder="Masukkan nama produk"
              containerStyle={styles.inputContainer}
            />
            
            <Input
              label="Harga"
              value={price}
              onChangeText={(text: string) => setPrice(text.replace(/[^0-9]/g, ''))}
              placeholder="0"
              keyboardType="numeric"
              prefix="Rp"
              containerStyle={styles.inputContainer}
            />
            
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Kategori</Text>
              <TouchableOpacity
                style={[styles.categorySelector, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => setShowCategoryPicker(!showCategoryPicker)}
              >
                <Text style={[styles.categoryValue, { color: colors.text }]}>
                  {PRODUCT_CATEGORIES.find(c => c.value === category)?.label || 'Pilih Kategori'}
                </Text>
                <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
              
              {showCategoryPicker && (
                <View style={[styles.categoryOptions, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat.value}
                      style={[
                        styles.categoryOption,
                        category === cat.value && { backgroundColor: Colors.primary + '15' },
                      ]}
                      onPress={() => {
                        setCategory(cat.value);
                        setShowCategoryPicker(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.categoryOptionText,
                          { color: category === cat.value ? Colors.primary : colors.text },
                        ]}
                      >
                        {cat.label}
                      </Text>
                      {category === cat.value && (
                        <Ionicons name="checkmark" size={18} color={Colors.primary} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </Card>

          {/* Inventory */}
          <Card style={styles.formSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Inventori</Text>
            
            <Input
              label="Barcode / SKU"
              value={barcode}
              onChangeText={setBarcode}
              placeholder="Scan atau masukkan kode"
              suffix={
                <TouchableOpacity onPress={handleScanBarcode}>
                  <Ionicons name="barcode-outline" size={22} color={colors.text} />
                </TouchableOpacity>
              }
              containerStyle={styles.inputContainer}
            />
            
            <View style={styles.stockContainer}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Jumlah Stok</Text>
              <QuantityStepper
                value={stock}
                onIncrement={() => setStock(s => s + 1)}
                onDecrement={() => setStock(s => Math.max(0, s - 1))}
                min={0}
                size="lg"
              />
            </View>
          </Card>

          {/* Description */}
          <Card style={styles.formSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Deskripsi (Opsional)</Text>
            <Input
              value={description}
              onChangeText={setDescription}
              placeholder="Tambahkan deskripsi produk..."
              multiline
              numberOfLines={3}
              style={{ textAlignVertical: 'top', minHeight: 80 }}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Button */}
      <View style={[styles.bottomButton, { backgroundColor: colors.surface }]}>
        <Button
          title="Simpan Produk"
          onPress={handleSave}
          fullWidth
          size="lg"
          loading={loading}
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
  resetText: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  imageUpload: {
    aspectRatio: 1.5,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  uploadedImage: {
    width: '100%',
    height: '100%',
  },
  uploadText: {
    fontSize: FontSize.md,
    marginTop: Spacing.sm,
  },
  formSection: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  inputContainer: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    marginBottom: Spacing.sm,
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  categoryValue: {
    fontSize: FontSize.md,
  },
  categoryOptions: {
    marginTop: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  categoryOptionText: {
    fontSize: FontSize.md,
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
