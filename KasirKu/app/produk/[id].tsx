import React, { useState, useEffect } from 'react';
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
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';

import { Card, Button, Badge } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getProductById, deleteProduct } from '@/services/database';
import { useCartStore } from '@/stores';
import { formatCurrency, formatDate, getRelativeTime } from '@/utils';
import { Product, PRODUCT_CATEGORIES } from '@/types';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  
  const { addItem } = useCartStore();

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getProductById(id);
      setProduct(data);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (!product) return;
    router.push(`/produk/edit/${product.id}`);
  };

  const handleDelete = () => {
    if (!product) return;
    
    Alert.alert(
      'Hapus Produk',
      `Yakin ingin menghapus "${product.name}"? Tindakan ini tidak dapat dibatalkan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(product.id);
              router.back();
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus produk');
            }
          },
        },
      ]
    );
  };

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product);
    Alert.alert('Berhasil', `${product.name} ditambahkan ke keranjang`);
  };

  if (loading || !product) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.textSecondary }}>Memuat...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const categoryLabel = PRODUCT_CATEGORIES.find(c => c.value === product.category)?.label || product.category;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Detail Produk</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <View style={[styles.productImage, { backgroundColor: colors.surface }]}>
            {product.imageUri ? (
              <Image
                source={{ uri: product.imageUri }}
                style={styles.productImageInner}
                contentFit="cover"
              />
            ) : (
              <Ionicons name="cube-outline" size={80} color={colors.textSecondary} />
            )}
          </View>
          <View style={styles.statusBadge}>
            <Badge
              label={product.isAvailable ? 'Tersedia' : 'Tidak Tersedia'}
              variant={product.isAvailable ? 'success' : 'error'}
            />
          </View>
        </View>

        {/* Product Info */}
        <View style={styles.infoSection}>
          <View style={[styles.categoryBadge, { backgroundColor: Colors.primary + '20' }]}>
            <Text style={[styles.categoryText, { color: Colors.primary }]}>
              {categoryLabel}
            </Text>
          </View>
          <Text style={[styles.productName, { color: colors.text }]}>{product.name}</Text>
          <Text style={[styles.productPrice, { color: Colors.primary }]}>
            {formatCurrency(product.price)}
          </Text>
        </View>

        {/* Description */}
        {product.description && (
          <Card style={styles.descriptionCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="document-text-outline" size={20} color={colors.textSecondary} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Deskripsi</Text>
            </View>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {product.description}
            </Text>
          </Card>
        )}

        {/* Details */}
        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="folder-outline" size={20} color={colors.textSecondary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Kategori</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{categoryLabel}</Text>
            </View>
          </View>
          
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="layers-outline" size={20} color={colors.textSecondary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Stok</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{product.stock} pcs</Text>
            </View>
          </View>
          
          {product.barcode && (
            <>
              <View style={[styles.separator, { backgroundColor: colors.border }]} />
              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Ionicons name="barcode-outline" size={20} color={colors.textSecondary} />
                </View>
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Barcode</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{product.barcode}</Text>
                </View>
              </View>
            </>
          )}
        </Card>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {product.soldThisMonth || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Terjual Bulan Ini
            </Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {getRelativeTime(product.updatedAt)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Terakhir Diperbarui
            </Text>
          </Card>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={[styles.bottomActions, { backgroundColor: colors.surface }]}>
        <Button
          title="Hapus"
          onPress={handleDelete}
          variant="danger"
          style={styles.deleteButton}
          icon={<Ionicons name="trash-outline" size={18} color="#fff" style={{ marginRight: 4 }} />}
        />
        <Button
          title="Edit Produk"
          onPress={handleEdit}
          style={styles.editButton}
          icon={<Ionicons name="pencil" size={18} color="#fff" style={{ marginRight: 4 }} />}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingBottom: 100,
  },
  imageContainer: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  productImage: {
    width: '100%',
    aspectRatio: 1.5,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productImageInner: {
    width: '100%',
    height: '100%',
  },
  statusBadge: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
  },
  infoSection: {
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.sm,
  },
  categoryText: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  productName: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  productPrice: {
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  descriptionCard: {
    marginBottom: Spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  description: {
    fontSize: FontSize.md,
    lineHeight: 22,
  },
  detailsCard: {
    marginBottom: Spacing.lg,
    padding: 0,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  detailIcon: {
    width: 40,
    alignItems: 'center',
  },
  detailContent: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  detailLabel: {
    fontSize: FontSize.xs,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  separator: {
    height: 1,
    marginLeft: 40 + Spacing.md + Spacing.sm,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.lg,
  },
  statValue: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: Spacing.lg,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  deleteButton: {
    flex: 0.4,
  },
  editButton: {
    flex: 0.6,
  },
});
