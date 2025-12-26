import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { Image } from 'expo-image';

import { Card, Button, EmptyState, QuantityStepper } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCartStore } from '@/stores';
import { formatCurrency } from '@/utils';
import { CartItem } from '@/types';

export default function KasirScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const {
    transactionNumber,
    items,
    cashierName,
    totalItems,
    grandTotal,
    taxEnabled,
    clearCart,
    incrementQuantity,
    decrementQuantity,
    removeItem,
  } = useCartStore();

  const handleClearCart = () => {
    if (items.length === 0) return;
    
    Alert.alert(
      'Hapus Keranjang',
      'Yakin ingin menghapus semua item dari keranjang?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: clearCart },
      ]
    );
  };

  const handleScanBarcode = () => {
    router.push('/transaksi/scan');
  };

  const handleSelectProduct = () => {
    router.push('/(tabs)/produk');
  };

  const handlePayment = () => {
    if (items.length === 0) {
      Alert.alert('Keranjang Kosong', 'Tambahkan produk terlebih dahulu');
      return;
    }
    router.push('/transaksi/pembayaran');
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <Card style={styles.cartItem}>
      <View style={styles.cartItemContent}>
        <View style={[styles.productImage, { backgroundColor: colors.background }]}>
          {item.product.imageUri ? (
            <Image
              source={{ uri: item.product.imageUri }}
              style={styles.productImageInner}
              contentFit="cover"
            />
          ) : (
            <Ionicons name="cube-outline" size={32} color={colors.textSecondary} />
          )}
        </View>
        <View style={styles.productInfo}>
          <Text style={[styles.productName, { color: colors.text }]} numberOfLines={2}>
            {item.product.name}
          </Text>
          <Text style={[styles.productPrice, { color: colors.textSecondary }]}>
            {formatCurrency(item.product.price)}
          </Text>
          <Text style={[styles.subtotal, { color: Colors.primary }]}>
            {formatCurrency(item.subtotal)}
          </Text>
        </View>
        <View style={styles.quantityContainer}>
          <QuantityStepper
            value={item.quantity}
            onIncrement={() => incrementQuantity(item.id)}
            onDecrement={() => decrementQuantity(item.id)}
            size="sm"
          />
          <TouchableOpacity
            onPress={() => removeItem(item.id)}
            style={styles.removeButton}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <View>
          <Text style={[styles.transactionNumber, { color: colors.text }]}>
            {transactionNumber}
          </Text>
          <Text style={[styles.cashierName, { color: colors.textSecondary }]}>
            {cashierName}
          </Text>
        </View>
        <TouchableOpacity onPress={handleClearCart}>
          <Ionicons name="trash-outline" size={24} color={Colors.error} />
        </TouchableOpacity>
      </View>

      {/* Cart Items */}
      {items.length === 0 ? (
        <EmptyState
          icon="cart-outline"
          title="Keranjang Kosong"
          description="Scan barcode atau pilih produk untuk memulai transaksi"
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderCartItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: colors.surface }]}>
        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: colors.background }]}
            onPress={handleScanBarcode}
          >
            <Ionicons name="barcode-outline" size={20} color={colors.text} />
            <Text style={[styles.quickActionText, { color: colors.text }]}>
              Scan Barcode
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: colors.background }]}
            onPress={handleSelectProduct}
          >
            <Ionicons name="grid-outline" size={20} color={colors.text} />
            <Text style={[styles.quickActionText, { color: colors.text }]}>
              Pilih Manual
            </Text>
          </TouchableOpacity>
        </View>

        {/* Summary */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              {totalItems} item
            </Text>
            {taxEnabled && (
              <View style={[styles.taxBadge, { backgroundColor: Colors.primary + '20' }]}>
                <Text style={[styles.taxText, { color: Colors.primary }]}>+PPN</Text>
              </View>
            )}
          </View>
          <Text style={[styles.grandTotal, { color: colors.text }]}>
            {formatCurrency(grandTotal)}
          </Text>
        </View>

        {/* Pay Button */}
        <Button
          title="Bayar Sekarang"
          onPress={handlePayment}
          fullWidth
          size="lg"
          icon={<Ionicons name="wallet-outline" size={20} color="#fff" style={{ marginRight: 8 }} />}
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
  transactionNumber: {
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  cashierName: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  listContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cartItem: {
    padding: Spacing.md,
  },
  cartItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productImage: {
    width: 72,
    height: 72,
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
    marginBottom: 4,
  },
  productPrice: {
    fontSize: FontSize.sm,
  },
  subtotal: {
    fontSize: FontSize.md,
    fontWeight: '700',
    marginTop: 4,
  },
  quantityContainer: {
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  removeButton: {
    padding: Spacing.xs,
  },
  footer: {
    padding: Spacing.lg,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  quickActionText: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  summaryLabel: {
    fontSize: FontSize.sm,
  },
  taxBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  taxText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  grandTotal: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
  },
});
