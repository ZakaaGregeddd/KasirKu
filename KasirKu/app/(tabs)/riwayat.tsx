import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';

import { Card, Badge, EmptyState } from '@/components/ui';
import { Colors, Spacing, FontSize, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getAllTransactions, getTodaySummary } from '@/services/database';
import { formatCurrency, formatDateTime, formatDateShort } from '@/utils';
import { TransactionSummary, PAYMENT_METHODS } from '@/types';

export default function RiwayatScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [transactions, setTransactions] = useState<TransactionSummary[]>([]);
  const [todaySummary, setTodaySummary] = useState({
    totalTransactions: 0,
    totalRevenue: 0,
    totalItems: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [txs, summary] = await Promise.all([
        getAllTransactions(),
        getTodaySummary(),
      ]);
      setTransactions(txs);
      setTodaySummary(summary);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const getPaymentMethodIcon = (method: string): keyof typeof Ionicons.glyphMap => {
    const found = PAYMENT_METHODS.find(m => m.value === method);
    switch (found?.icon) {
      case 'cash': return 'cash-outline';
      case 'qr-code': return 'qr-code-outline';
      case 'card': return 'card-outline';
      case 'swap-horizontal': return 'swap-horizontal-outline';
      default: return 'cash-outline';
    }
  };

  const renderTransaction = ({ item }: { item: TransactionSummary }) => (
    <TouchableOpacity
      onPress={() => router.push(`/transaksi/${item.id}`)}
      activeOpacity={0.7}
    >
      <Card style={styles.transactionCard}>
        <View style={styles.transactionHeader}>
          <View>
            <Text style={[styles.transactionNumber, { color: colors.text }]}>
              {item.transactionNumber}
            </Text>
            <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
              {formatDateTime(item.createdAt)}
            </Text>
          </View>
          <Badge
            label={item.status === 'completed' ? 'Selesai' : item.status}
            variant={item.status === 'completed' ? 'success' : 'warning'}
            size="sm"
          />
        </View>
        <View style={styles.transactionFooter}>
          <View style={styles.paymentMethod}>
            <Ionicons
              name={getPaymentMethodIcon(item.paymentMethod)}
              size={16}
              color={colors.textSecondary}
            />
            <Text style={[styles.paymentMethodText, { color: colors.textSecondary }]}>
              {PAYMENT_METHODS.find(m => m.value === item.paymentMethod)?.label || item.paymentMethod}
            </Text>
          </View>
          <Text style={[styles.transactionTotal, { color: colors.text }]}>
            {formatCurrency(item.grandTotal)}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Riwayat Transaksi</Text>
      </View>

      {/* Today Summary */}
      <View style={styles.summaryContainer}>
        <Card style={styles.summaryCard}>
          <View style={styles.summaryContent}>
            <View style={styles.summaryItem}>
              <Ionicons name="receipt-outline" size={24} color={Colors.primary} />
              <Text style={[styles.summaryValue, { color: colors.text }]}>
                {todaySummary.totalTransactions}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Transaksi Hari Ini
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItem}>
              <Ionicons name="wallet-outline" size={24} color={Colors.success} />
              <Text style={[styles.summaryValue, { color: colors.text }]}>
                {formatCurrency(todaySummary.totalRevenue)}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Pendapatan Hari Ini
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Transaction List */}
      {transactions.length === 0 && !loading ? (
        <EmptyState
          icon="receipt-outline"
          title="Belum Ada Transaksi"
          description="Transaksi yang selesai akan muncul di sini"
        />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={renderTransaction}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    textAlign: 'center',
  },
  summaryContainer: {
    padding: Spacing.lg,
  },
  summaryCard: {
    padding: Spacing.lg,
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  summaryValue: {
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  summaryLabel: {
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  divider: {
    width: 1,
    height: 60,
    marginHorizontal: Spacing.md,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  transactionCard: {
    padding: Spacing.md,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  transactionNumber: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  transactionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  paymentMethodText: {
    fontSize: FontSize.sm,
  },
  transactionTotal: {
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
});
