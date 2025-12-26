import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { Image } from 'expo-image';

import { Card, SearchBar, Chip, EmptyState, Button } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getAllProducts, searchProducts, getProductsByCategory } from '@/services/database';
import { useCartStore } from '@/stores';
import { formatCurrency } from '@/utils';
import { Product, ProductCategory, PRODUCT_CATEGORIES } from '@/types';

type FilterCategory = ProductCategory | 'semua';

const FILTER_OPTIONS: { value: FilterCategory; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  ...PRODUCT_CATEGORIES,
];

export default function ProdukScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('semua');
  const [loading, setLoading] = useState(true);

  const { addItem } = useCartStore();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      let result: Product[];
      if (searchQuery) {
        result = await searchProducts(searchQuery);
      } else if (selectedCategory !== 'semua') {
        result = await getProductsByCategory(selectedCategory);
      } else {
        result = await getAllProducts();
      }
      setProducts(result);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory]);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts])
  );

  const handleSearch = (text: string) => {
    setSearchQuery(text);
  };

  const handleCategoryChange = (category: FilterCategory) => {
    setSelectedCategory(category);
  };

  const handleScanBarcode = () => {
    router.push('/transaksi/scan');
  };

  const handleAddProduct = () => {
    router.push('/produk/tambah');
  };

  const handleProductPress = (product: Product) => {
    router.push(`/produk/${product.id}`);
  };

  const handleAddToCart = (product: Product) => {
    addItem(product);
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity onPress={() => handleProductPress(item)} activeOpacity={0.7}>
      <Card style={styles.productCard}>
        <View style={styles.productContent}>
          <View style={[styles.productImage, { backgroundColor: colors.background }]}>
            {item.imageUri ? (
              <Image
                source={{ uri: item.imageUri }}
                style={styles.productImageInner}
                contentFit="cover"
              />
            ) : (
              <Ionicons name="cube-outline" size={28} color={colors.textSecondary} />
            )}
          </View>
          <View style={styles.productInfo}>
            <Text style={[styles.productName, { color: colors.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={[styles.productPrice, { color: Colors.primary }]}>
              {formatCurrency(item.price)}
            </Text>
            <Text style={[styles.productStock, { color: colors.textSecondary }]}>
              Stok: {item.stock}
            </Text>
          </View>
          <View style={styles.productActions}>
            <TouchableOpacity
              onPress={() => handleProductPress(item)}
              style={[styles.editButton, { backgroundColor: colors.background }]}
            >
              <Ionicons name="pencil" size={16} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleAddToCart(item)}
              style={[styles.addButton, { backgroundColor: Colors.primary }]}
            >
              <Ionicons name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity>
            <Ionicons name="menu" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Produk</Text>
          <TouchableOpacity>
            <View style={[styles.avatar, { backgroundColor: Colors.primary }]}>
              <Text style={styles.avatarText}>K</Text>
            </View>
          </TouchableOpacity>
        </View>
        
        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder="Cari produk..."
          onScanPress={handleScanBarcode}
          style={styles.searchBar}
        />

        {/* Category Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {FILTER_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              selected={selectedCategory === option.value}
              onPress={() => handleCategoryChange(option.value)}
              style={styles.filterChip}
            />
          ))}
        </ScrollView>
      </View>

      {/* Product List */}
      {products.length === 0 && !loading ? (
        <EmptyState
          icon="cube-outline"
          title="Belum Ada Produk"
          description="Tambahkan produk pertama Anda untuk memulai"
          action={
            <Button
              title="Tambah Produk"
              onPress={handleAddProduct}
              icon={<Ionicons name="add" size={20} color="#fff" style={{ marginRight: 4 }} />}
            />
          }
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: Colors.primary }]}
        onPress={handleAddProduct}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  searchBar: {
    marginTop: Spacing.sm,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  filterChip: {
    marginRight: 0,
  },
  listContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  productCard: {
    padding: Spacing.md,
  },
  productContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productImage: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productImageInner: {
    width: '100%',
    height: '100%',
  },
  productInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  productName: {
    fontSize: FontSize.md,
    fontWeight: '600',
    marginBottom: 2,
  },
  productPrice: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  productStock: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  productActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  editButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
