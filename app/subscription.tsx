import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { X, Check, Crown, Zap, Clock, TrendingUp } from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { useSubscriptionPlans, useUserSubscription, formatCurrency } from '@/lib/hooks';
import { supabase } from '@/lib/supabase';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';
import { SubscriptionPlan } from '@/lib/types';

export default function SubscriptionScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { plans, loading } = useSubscriptionPlans();
  const { subscription } = useUserSubscription(user?.id);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showRecharge, setShowRecharge] = useState(false);

  const currentPlanId = subscription?.plan_id;

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    setMessage(null);
    setShowRecharge(false);
    if (plan.monthly_price === 0) {
      setMessage('You are already on the free plan.');
      return;
    }

    if (currentPlanId === plan.id) {
      setMessage('This plan is already active on your account.');
      return;
    }

    setSubscribing(plan.id);
    try {
      const { data: wallet } = await supabase
        .from('user_wallets')
        .select('balance')
        .eq('user_id', user!.id)
        .maybeSingle();

      const balance = (wallet as any)?.balance || 0;

      if (balance < plan.monthly_price) {
        setMessage(`You need ${formatCurrency(plan.monthly_price)} in your wallet. Current balance: ${formatCurrency(balance)}.`);
        setShowRecharge(true);
        return;
      }

      const { error: walletError } = await supabase
        .from('user_wallets')
        .update({
          balance: balance - plan.monthly_price,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user!.id);
      if (walletError) throw walletError;

      const { error: transactionError } = await supabase.from('wallet_transactions').insert({
        user_id: user!.id,
        amount: plan.monthly_price,
        type: 'debit',
        description: `Subscription: ${plan.name}`,
      });
      if (transactionError) throw transactionError;

      if (subscription) {
        const { error } = await supabase
          .from('user_subscriptions')
          .update({ is_active: false })
          .eq('id', subscription.id);
        if (error) throw error;
      }

      const { error: subscriptionError } = await supabase.from('user_subscriptions').insert({
        user_id: user!.id,
        plan_id: plan.id,
        is_active: true,
        started_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
      if (subscriptionError) throw subscriptionError;

      setMessage(`You are now on the ${plan.name} plan. Enjoy recording longer videos.`);
    } catch {
      setMessage('Subscription failed. Please try again.');
    } finally {
      setSubscribing(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <X size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Subscription Plans</Text>
        <View style={{ width: 24 }} />
      </View>

      {message ? <View style={styles.messageCard}><Text style={styles.messageText}>{message}</Text>{showRecharge ? <Pressable style={styles.rechargeButton} onPress={() => router.push('/(tabs)/wallet')}><Text style={styles.rechargeText}>Recharge Wallet</Text></Pressable> : null}</View> : null}

      <View style={styles.heroSection}>
        <Crown size={40} color={Colors.accent} />
        <Text style={styles.heroTitle}>Unlock Longer Recordings</Text>
        <Text style={styles.heroSubtitle}>
          Free reels up to 60 seconds. Subscribe to record videos up to 30 minutes.
          Overage charges apply beyond your plan limit.
        </Text>
      </View>

      {plans.map((plan: SubscriptionPlan, index: number) => {
        const isCurrent = currentPlanId === plan.id;
        const isPopular = index === 2;
        const maxMin = Math.floor(plan.max_duration_seconds / 60);

        return (
          <View
            key={plan.id}
            style={[
              styles.planCard,
              isPopular && styles.planCardPopular,
              isCurrent && styles.planCardCurrent,
            ]}
          >
            {isPopular && (
              <View style={styles.popularBadge}>
                <TrendingUp size={12} color={Colors.text} />
                <Text style={styles.popularText}>Most Popular</Text>
              </View>
            )}

            <View style={styles.planHeader}>
              <View style={styles.planIconWrap}>
                {plan.monthly_price === 0 ? (
                  <Zap size={22} color={Colors.textMuted} />
                ) : (
                  <Crown size={22} color={isPopular ? Colors.accent : Colors.primary} />
                )}
              </View>
              <View style={styles.planTitleWrap}>
                <Text style={styles.planName}>{plan.name}</Text>
                <View style={styles.durationRow}>
                  <Clock size={12} color={Colors.textMuted} />
                  <Text style={styles.planDuration}>
                    {maxMin === 0 ? '60 sec' : `Up to ${maxMin} min`}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={styles.planDescription}>{plan.description}</Text>

            <View style={styles.priceRow}>
              <Text style={styles.priceAmount}>
                {plan.monthly_price === 0 ? 'FREE' : formatCurrency(plan.monthly_price)}
              </Text>
              {plan.monthly_price > 0 && <Text style={styles.pricePeriod}>/month</Text>}
            </View>

            {plan.overage_per_minute > 0 && (
              <Text style={styles.overageText}>
                Overage: {formatCurrency(plan.overage_per_minute)}/min after limit
              </Text>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.planButton,
                isCurrent
                  ? styles.planButtonCurrent
                  : isPopular
                    ? styles.planButtonPopular
                    : styles.planButtonNormal,
                pressed && styles.buttonPressed,
                subscribing === plan.id && styles.buttonDisabled,
              ]}
              onPress={() => handleSubscribe(plan)}
              disabled={isCurrent || subscribing === plan.id}
            >
              {subscribing === plan.id ? (
                <ActivityIndicator color={Colors.text} />
              ) : isCurrent ? (
                <Text style={styles.planButtonText}>Current Plan</Text>
              ) : plan.monthly_price === 0 ? (
                <Text style={styles.planButtonText}>Free Forever</Text>
              ) : (
                <Text style={styles.planButtonText}>Subscribe Now</Text>
              )}
            </Pressable>
          </View>
        );
      })}

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>How it works</Text>
        <View style={styles.infoItem}>
          <Check size={16} color={Colors.success} />
          <Text style={styles.infoText}>Record unlimited reels within your plan's time limit</Text>
        </View>
        <View style={styles.infoItem}>
          <Check size={16} color={Colors.success} />
          <Text style={styles.infoText}>Watching is always free for everyone</Text>
        </View>
        <View style={styles.infoItem}>
          <Check size={16} color={Colors.success} />
          <Text style={styles.infoText}>Extend recording with wallet balance at per-minute rates</Text>
        </View>
        <View style={styles.infoItem}>
          <Check size={16} color={Colors.success} />
          <Text style={styles.infoText}>Cancel anytime - subscription lasts 30 days</Text>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 55,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xl,
    color: Colors.text,
  },
  messageCard: { marginHorizontal: Spacing.md, marginBottom: Spacing.md, padding: Spacing.md, borderRadius: BorderRadius.lg, backgroundColor: `${Colors.accent}15`, borderWidth: 1, borderColor: `${Colors.accent}45` },
  messageText: { fontFamily: FontFamilies.medium, fontSize: FontSizes.sm, lineHeight: 20, color: Colors.text },
  rechargeButton: { alignSelf: 'flex-start', marginTop: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.primary },
  rechargeText: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.text },
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  heroTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xl,
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  planCard: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  planCardPopular: {
    borderColor: Colors.accent,
    backgroundColor: `${Colors.accent}08`,
  },
  planCardCurrent: {
    borderColor: Colors.success,
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    left: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  popularText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xs,
    color: Colors.text,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  planIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  planTitleWrap: {
    flex: 1,
  },
  planName: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  planDuration: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },
  planDescription: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 4,
  },
  priceAmount: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxxl,
    color: Colors.text,
  },
  pricePeriod: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  overageText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  planButton: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planButtonNormal: {
    backgroundColor: Colors.primary,
  },
  planButtonPopular: {
    backgroundColor: Colors.accent,
  },
  planButtonCurrent: {
    backgroundColor: Colors.surfaceLight,
    borderWidth: 1,
    borderColor: Colors.success,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  planButtonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  infoSection: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.sm,
  },
  infoTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  infoText: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
