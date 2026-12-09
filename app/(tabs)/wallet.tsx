import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {
  Wallet as WalletIcon,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Tag,
} from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { useUserWallet, formatCurrency } from '@/lib/hooks';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';
import { supabase } from '@/lib/supabase';

const QUICK_AMOUNTS = [25, 100, 200, 250, 500];

export default function WalletScreen() {
  const { user } = useAuth();
  const { wallet, transactions, loading, refetch } = useUserWallet(user?.id);
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [processing, setProcessing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const balance = wallet?.balance || 0;

  const handleRecharge = async () => {
    const amount = parseFloat(rechargeAmount);
    if (!amount || amount < 25) {
      Alert.alert('Minimum recharge', 'Please recharge at least ₹25.');
      return;
    }

    setProcessing(true);
    try {
      let finalAmount = amount;

      if (couponCode) {
        const { data: coupon } = await supabase
          .from('coupon_codes')
          .select('*')
          .eq('code', couponCode.toUpperCase())
          .eq('is_active', true)
          .maybeSingle();

        if (coupon && (coupon as any).used_count < (coupon as any).max_uses) {
          if ((coupon as any).discount_type === 'percentage') {
            finalAmount = amount - (amount * (coupon as any).discount_value) / 100;
          } else {
            finalAmount = Math.max(0, amount - (coupon as any).discount_value);
          }
        }
      }

      if (wallet) {
        const { error } = await supabase
          .from('user_wallets')
          .update({ balance: balance + finalAmount, updated_at: new Date().toISOString() })
          .eq('user_id', user!.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_wallets')
          .insert({ user_id: user!.id, balance: finalAmount });
        if (error) throw error;
      }

      const { error: transactionError } = await supabase.from('wallet_transactions').insert({
        user_id: user!.id,
        amount: finalAmount,
        type: 'credit',
        description: `Wallet recharge${couponCode ? ` (Coupon: ${couponCode})` : ''}`,
      });
      if (transactionError) throw transactionError;

      setRechargeAmount('');
      setCouponCode('');
      Alert.alert('Success', `\u20B9${finalAmount.toFixed(2)} added to your wallet!`);
      refetch();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Recharge failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Wallet</Text>
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <WalletIcon size={20} color={Colors.text} />
          <Text style={styles.balanceLabel}>Available Balance</Text>
        </View>
        <Text style={styles.balanceAmount}>{formatCurrency(balance)}</Text>
        <Text style={styles.balanceHint}>Use your balance for recordings and paid videos.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recharge Wallet</Text>
        <Text style={styles.rechargeHint}>₹25 minimum. Choose an amount or enter a custom value.</Text>
        <View style={styles.quickAmounts}>
          {QUICK_AMOUNTS.map((amt) => (
            <Pressable
              key={amt}
              style={[
                styles.quickButton,
                rechargeAmount === amt.toString() && styles.quickButtonActive,
              ]}
              onPress={() => setRechargeAmount(amt.toString())}
            >
              <Text
                style={[
                  styles.quickButtonText,
                  rechargeAmount === amt.toString() && styles.quickButtonTextActive,
                ]}
              >
                {formatCurrency(amt)}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.inputRow}>
          <Text style={styles.inputPrefix}>{'\u20B9'}</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="25"
            placeholderTextColor={Colors.textMuted}
            keyboardType="numeric"
            value={rechargeAmount}
            onChangeText={setRechargeAmount}
          />
        </View>

        <View style={styles.couponRow}>
          <Tag size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.couponInput}
            placeholder="Coupon code (optional)"
            placeholderTextColor={Colors.textMuted}
            value={couponCode}
            onChangeText={(text) => setCouponCode(text.toUpperCase())}
            autoCapitalize="characters"
          />
        </View>

        <Pressable
          style={({ pressed }) => [styles.rechargeButton, pressed && styles.buttonPressed, processing && styles.buttonDisabled]}
          onPress={handleRecharge}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color={Colors.text} />
          ) : (
            <>
              <Plus size={20} color={Colors.text} />
              <Text style={styles.rechargeButtonText}>Recharge Now</Text>
            </>
          )}
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transaction History</Text>
        {transactions.length === 0 ? (
          <View style={styles.emptyTx}>
            <Text style={styles.emptyTxText}>No transactions yet</Text>
          </View>
        ) : (
          transactions.map((tx) => (
            <View key={tx.id} style={styles.txItem}>
              <View
                style={[
                  styles.txIcon,
                  tx.type === 'credit' ? styles.txIconCredit : styles.txIconDebit,
                ]}
              >
                {tx.type === 'credit' ? (
                  <ArrowDownLeft size={18} color={Colors.success} />
                ) : (
                  <ArrowUpRight size={18} color={Colors.error} />
                )}
              </View>
              <View style={styles.txInfo}>
                <Text style={styles.txDescription} numberOfLines={1}>
                  {tx.description}
                </Text>
                <Text style={styles.txDate}>
                  {new Date(tx.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </Text>
              </View>
              <Text
                style={[
                  styles.txAmount,
                  tx.type === 'credit' ? styles.txAmountCredit : styles.txAmountDebit,
                ]}
              >
                {tx.type === 'credit' ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </Text>
            </View>
          ))
        )}
      </View>

      <View style={{ height: Spacing.xxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: 50,
    paddingBottom: Spacing.sm,
  },
  screenTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxl,
    color: Colors.text,
  },
  balanceCard: {
    margin: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  balanceLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  balanceAmount: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxxl,
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  balanceHint: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  section: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  rechargeHint: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  quickAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  quickButton: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  quickButtonText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  quickButtonTextActive: {
    color: Colors.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputPrefix: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginRight: Spacing.sm,
  },
  amountInput: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.lg,
    color: Colors.text,
    paddingVertical: Spacing.md,
  },
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  couponInput: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.md,
    color: Colors.text,
    paddingVertical: Spacing.md,
  },
  rechargeButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  rechargeButtonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  emptyTx: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyTxText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.textMuted,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  txIconCredit: {
    backgroundColor: `${Colors.success}20`,
  },
  txIconDebit: {
    backgroundColor: `${Colors.error}20`,
  },
  txInfo: {
    flex: 1,
  },
  txDescription: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.text,
    marginBottom: 2,
  },
  txDate: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },
  txAmount: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
  },
  txAmountCredit: {
    color: Colors.success,
  },
  txAmountDebit: {
    color: Colors.error,
  },
});
