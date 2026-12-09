import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Share,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  X,
  ChevronRight,
  User,
  Crown,
  Wallet,
  Bell,
  Lock,
  HelpCircle,
  FileText,
  Share2,
  LogOut,
  Info,
  Trash2,
} from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { profile, signOut, user } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'signout' | 'delete' | null>(null);

  const confirmSignOut = () => setConfirmAction('signout');

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(null);
    const result = await signOut();
    if (result.error) {
      setSignOutError('Could not sign out. Check your connection and try again.');
      setSigningOut(false);
      return;
    }
    router.replace('/(auth)/onboarding');
  };

  const confirmDeleteAccount = () => setConfirmAction('delete');

  const deleteAccount = async () => {
    if (!user) return;
    setDeleting(true);
    setSignOutError(null);
    const { error } = await supabase.rpc('delete_my_account');
    if (error) {
      setSignOutError('The account could not be deleted. Please try again.');
      setDeleting(false);
      return;
    }
    await signOut();
    router.replace('/(auth)/onboarding');
  };

  const settingsGroups = [
    {
      title: 'Account',
      items: [
        { icon: User, label: 'Edit Profile', onPress: () => router.push('/edit-profile') },
        { icon: Crown, label: 'Subscription', onPress: () => router.push('/subscription') },
        { icon: Wallet, label: 'Wallet', onPress: () => router.push('/(tabs)/wallet') },
      ],
    },
    {
      title: 'Preferences',
      items: [
        { icon: Bell, label: 'Notifications', onPress: () => router.push('/preferences') },
        { icon: Lock, label: 'Privacy & Security', onPress: () => router.push('/preferences') },
      ],
    },
    {
      title: 'About',
      items: [
        { icon: Info, label: 'About Reelbox', onPress: () => router.push({ pathname: '/legal', params: { type: 'about' } }) },
        { icon: HelpCircle, label: 'Help & Support', onPress: () => router.push({ pathname: '/legal', params: { type: 'help' } }) },
        { icon: FileText, label: 'Terms of Service', onPress: () => router.push({ pathname: '/legal', params: { type: 'terms' } }) },
        { icon: FileText, label: 'Privacy Policy', onPress: () => router.push({ pathname: '/legal', params: { type: 'privacy' } }) },
      ],
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <X size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.userCard}>
        <View style={styles.userAvatar}>
          <Text style={styles.userAvatarText}>
            {(profile?.display_name || 'U')[0]?.toUpperCase()}
          </Text>
        </View>
        <View>
          <Text style={styles.userName}>{profile?.display_name || 'Creator'}</Text>
          <Text style={styles.userHandle}>@{profile?.username || 'creator'}</Text>
        </View>
      </View>

      {settingsGroups.map((group, gi) => (
        <View key={gi} style={styles.group}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          <View style={styles.groupCard}>
            {group.items.map((item, ii) => {
              const Icon = item.icon;
              return (
                <Pressable
                  key={ii}
                  style={[
                    styles.settingItem,
                    ii < group.items.length - 1 && styles.settingItemBorder,
                  ]}
                  onPress={item.onPress}
                >
                  <View style={styles.settingIconWrap}>
                    <Icon size={20} color={Colors.textSecondary} />
                  </View>
                  <Text style={styles.settingLabel}>{item.label}</Text>
                  <ChevronRight size={18} color={Colors.textMuted} />
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      <View style={styles.group}>
        <View style={styles.groupCard}>
          <Pressable style={[styles.settingItem]} onPress={() => Share.share({ message: 'Discover original reels on Reelbox.' })}>
            <View style={styles.settingIconWrap}>
              <Share2 size={20} color={Colors.textSecondary} />
            </View>
            <Text style={styles.settingLabel}>Share Reelbox</Text>
            <ChevronRight size={18} color={Colors.textMuted} />
          </Pressable>
        </View>
      </View>

      {signOutError ? <Text style={styles.signOutError}>{signOutError}</Text> : null}
      {confirmAction ? (
        <View style={styles.confirmCard}>
          <Text style={styles.confirmTitle}>{confirmAction === 'delete' ? 'Delete your account permanently?' : 'Sign out of Reelbox?'}</Text>
          <Text style={styles.confirmMessage}>{confirmAction === 'delete' ? 'Your profile, reels, wallet, purchases, and history will be removed.' : 'You can sign back in whenever you are ready.'}</Text>
          <View style={styles.confirmActions}>
            <Pressable style={styles.confirmCancel} onPress={() => setConfirmAction(null)}><Text style={styles.confirmCancelText}>Cancel</Text></Pressable>
            <Pressable style={styles.confirmProceed} onPress={() => { const action = confirmAction; setConfirmAction(null); if (action === 'delete') deleteAccount(); else handleSignOut(); }}><Text style={styles.confirmProceedText}>{confirmAction === 'delete' ? 'Delete permanently' : 'Sign out'}</Text></Pressable>
          </View>
        </View>
      ) : null}
      <Pressable style={[styles.deleteButton, deleting && styles.signOutDisabled]} onPress={confirmDeleteAccount} disabled={deleting || signingOut}>
        {deleting ? <ActivityIndicator color={Colors.error} /> : <Trash2 size={20} color={Colors.error} />}
        <Text style={styles.signOutText}>{deleting ? 'Deleting account...' : 'Delete Account'}</Text>
      </Pressable>
      <Pressable style={[styles.signOutButton, signingOut && styles.signOutDisabled]} onPress={confirmSignOut} disabled={signingOut || deleting}>
        {signingOut ? <ActivityIndicator color={Colors.error} /> : <LogOut size={20} color={Colors.error} />}
        <Text style={styles.signOutText}>{signingOut ? 'Signing out...' : 'Sign Out'}</Text>
      </Pressable>

      <Text style={styles.versionText}>Reelbox v1.0.0</Text>

      <View style={{ height: Spacing.xxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  userName: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  userHandle: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  group: {
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  groupTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
    textTransform: 'uppercase',
  },
  groupCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  settingLabel: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: `${Colors.error}10`,
    borderWidth: 1,
    borderColor: `${Colors.error}40`,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: `${Colors.error}15`,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  signOutDisabled: {
    opacity: 0.65,
  },
  confirmCard: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: `${Colors.error}55`,
  },
  confirmTitle: { fontFamily: FontFamilies.bold, fontSize: FontSizes.md, color: Colors.text },
  confirmMessage: { fontFamily: FontFamilies.regular, fontSize: FontSizes.sm, lineHeight: 20, color: Colors.textSecondary, marginTop: Spacing.xs },
  confirmActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  confirmCancel: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
  confirmCancelText: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.textSecondary },
  confirmProceed: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: Colors.error },
  confirmProceedText: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.text },
  signOutError: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.error,
    textAlign: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  signOutText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.error,
  },
  versionText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
