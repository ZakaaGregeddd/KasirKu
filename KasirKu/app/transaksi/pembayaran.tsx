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

import { Card, Button, Chip, NumericKeypad } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCartStore } from '@/stores';
import { createTransaction } from '@/services/database';
import { formatCurrency } from '@/utils';
import { PaymentMethod, PAYMENT_METHODS } from '@/types';

export default function PembayaranScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const {
    transactionNumber,
    items,
    cashierName,
    subtotal,
    tax,
    grandTotal,
    clearCart,
    generateNewTransactionNumber,
  } = useCartStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('tunai');
  const [amountReceived, setAmountReceived] = useState('');
  const [loading, setLoading] = useState(false);

  const receivedAmount = parseInt(amountReceived) || 0;
  const change = receivedAmount - grandTotal;
  const canPay = paymentMethod !== 'tunai' || receivedAmount >= grandTotal;

  const handleKeyPress = (key: string) => {
    setAmountReceived(prev => prev + key);
  };

  const handleClear = () => {
    setAmountReceived('');
  };

  const handleBackspace = () => {
    setAmountReceived(prev => prev.slice(0, -1));
  };

  const handleQuickAmount = (amount: number | 'exact') => {
    if (amount === 'exact') {
      setAmountReceived(grandTotal.toString());
    } else {
      setAmountReceived(amount.toString());
    }
  };

  const handlePay = async () => {
    if (!canPay) {
      Alert.alert('Error', 'Jumlah uang tidak mencukupi');
      return;
    }

    setLoading(true);
    try {
      await createTransaction(
        transactionNumber,
        items,
        subtotal,
        tax,
        grandTotal,
        paymentMethod,
        receivedAmount,
        Math.max(0, change),
        cashierName
      );

      Alert.alert(
        'Transaksi Berhasil',
        `Pembayaran ${formatCurrency(grandTotal)} berhasil.\n${change > 0 ? `Kembalian: ${formatCurrency(change)}` : ''}`,
        [
          {
            text: 'Cetak Struk',
            onPress: () => {
              // TODO: Print receipt
              clearCart();
              generateNewTransactionNumber();
              router.replace('/(tabs)');
            },
          },
          {
            text: 'Selesai',
            onPress: () => {
              clearCart();
              generateNewTransactionNumber();
              router.replace('/(tabs)');
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan transaksi');
    } finally {
      setLoading(false);
    }
  };

  const getQuickAmounts = () => {
    const amounts = [];
    const rounded = Math.ceil(grandTotal / 10000) * 10000;
    if (rounded > grandTotal) amounts.push(rounded);
    if (rounded + 50000 > grandTotal) amounts.push(rounded + 50000);
    if (rounded + 100000 > grandTotal) amounts.push(rounded + 100000);
    return amounts.slice(0, 3);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Pembayaran</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Total */}
        <View style={styles.totalSection}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total Tagihan</Text>
          <Text style={[styles.totalAmount, { color: colors.text }]}>
            {formatCurrency(grandTotal)}
          </Text>
        </View>

        {/* Payment Methods */}
        <View style={styles.paymentMethods}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            Metode Pembayaran
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.methodsContainer}>
              {PAYMENT_METHODS.map((method) => (
                <Chip
                  key={method.value}
                  label={method.label}
                  selected={paymentMethod === method.value}
                  onPress={() => setPaymentMethod(method.value)}
                  icon={
                    <Ionicons
                      name={method.icon as any}
                      size={16}
                      color={paymentMethod === method.value ? '#fff' : colors.text}
                    />
                  }
                  style={styles.methodChip}
                />
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Amount Display */}
        {paymentMethod === 'tunai' && (
          <>
            <Card style={styles.amountCard}>
              <View style={styles.amountRow}>
                <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>
                  Uang Diterima
                </Text>
                <Text style={[styles.amountValue, { color: colors.text }]}>
                  {amountReceived ? formatCurrency(receivedAmount) : 'Rp 0'}
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.amountRow}>
                <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>
                  Kembalian
                </Text>
                <Text
                  style={[
                    styles.amountValue,
                    { color: change >= 0 ? Colors.success : Colors.error },
                  ]}
                >
                  {formatCurrency(Math.max(0, change))}
                </Text>
              </View>
            </Card>

            {/* Quick Amounts */}
            <View style={styles.quickAmounts}>
              <Chip
                label="Uang Pas"
                onPress={() => handleQuickAmount('exact')}
                style={styles.quickChip}
              />
              {getQuickAmounts().map((amount) => (
                <Chip
                  key={amount}
                  label={formatCurrency(amount)}
                  onPress={() => handleQuickAmount(amount)}
                  style={styles.quickChip}
                />
              ))}
            </View>

            {/* Numeric Keypad */}
            <NumericKeypad
              onKeyPress={handleKeyPress}
              onClear={handleClear}
              onBackspace={handleBackspace}
              style={styles.keypad}
            />
          </>
        )}

        {paymentMethod !== 'tunai' && (
          <Card style={styles.nonCashInfo}>
            <Ionicons name="information-circle-outline" size={24} color={Colors.info} />
            <Text style={[styles.nonCashText, { color: colors.textSecondary }]}>
              {paymentMethod === 'qris'
                ? 'Tampilkan kode QR kepada pelanggan untuk melakukan pembayaran'
                : paymentMethod === 'debit'
                ? 'Minta pelanggan untuk menggesek atau tap kartu debit'
                : 'Minta pelanggan untuk melakukan transfer ke rekening toko'}
            </Text>
          </Card>
        )}
      </ScrollView>

      {/* Pay Button */}
      <View style={[styles.bottomButton, { backgroundColor: colors.surface }]}>
        <Button
          title="Bayar & Cetak Struk"
          onPress={handlePay}
          fullWidth
          size="lg"
          loading={loading}
          disabled={!canPay}
          icon={<Ionicons name="print-outline" size={20} color="#fff" style={{ marginRight: 8 }} />}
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
    paddingBottom: 100,
  },
  totalSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  totalLabel: {
    fontSize: FontSize.md,
    marginBottom: Spacing.xs,
  },
  totalAmount: {
    fontSize: 40,
    fontWeight: '800',
  },
  paymentMethods: {
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
  methodsContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  methodChip: {
    marginRight: 0,
  },
  amountCard: {
    marginBottom: Spacing.lg,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  amountLabel: {
    fontSize: FontSize.md,
  },
  amountValue: {
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  quickChip: {
    marginRight: 0,
  },
  keypad: {
    marginBottom: Spacing.lg,
  },
  nonCashInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  nonCashText: {
    flex: 1,
    fontSize: FontSize.md,
    lineHeight: 22,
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
