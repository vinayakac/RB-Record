import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Check, ChevronLeft, Bell, Lock, MessageCircle } from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { BorderRadius, Colors, FontFamilies, FontSizes, Spacing } from '@/lib/theme';

type Preferences = {
  notifications_enabled: boolean;
  private_account: boolean;
  allow_comments: boolean;
};

const defaultPreferences: Preferences = {
  notifications_enabled: true,
  private_account: false,
  allow_comments: true,
};

export default function PreferencesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<keyof Preferences | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const { data, error: loadError } = await supabase
        .from('user_settings')
        .select('notifications_enabled, private_account, allow_comments')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!active) return;
      if (loadError) setError('Your preferences could not be loaded.');
      if (data) setPreferences({ ...defaultPreferences, ...(data as Preferences) });
      setLoading(false);
    })();
    return () => { active = false; };
  }, [user]);

  const updatePreference = async (key: keyof Preferences, value: boolean) => {
    if (!user) return;
    const previous = preferences[key];
    setPreferences((current) => ({ ...current, [key]: value }));
    setSavingKey(key);
    setError(null);
    const { error: saveError } = await supabase.from('user_settings').upsert({
      user_id: user.id,
      ...preferences,
      [key]: value,
      updated_at: new Date().toISOString(),
    });
    if (saveError) {
      setPreferences((current) => ({ ...current, [key]: previous }));
      setError('That preference could not be saved. Please try again.');
    }
    setSavingKey(null);
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}><ChevronLeft size={24} color={Colors.text} /></Pressable>
        <Text style={styles.title}>Preferences</Text>
        <View style={styles.backButton}><Check size={22} color={Colors.success} /></View>
      </View>
      <Text style={styles.intro}>Control how Reelbox communicates with you and how your profile is seen.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PreferenceRow icon={<Bell size={20} color={Colors.primary} />} title="Notifications" description="Get updates about comments, likes, and creators you follow." value={preferences.notifications_enabled} disabled={savingKey === 'notifications_enabled'} onChange={(value) => updatePreference('notifications_enabled', value)} />
      <PreferenceRow icon={<Lock size={20} color={Colors.accent} />} title="Private account" description="Only approved viewers can discover your profile and reels." value={preferences.private_account} disabled={savingKey === 'private_account'} onChange={(value) => updatePreference('private_account', value)} />
      <PreferenceRow icon={<MessageCircle size={20} color={Colors.success} />} title="Allow comments" description="Let viewers leave comments on your public reels." value={preferences.allow_comments} disabled={savingKey === 'allow_comments'} onChange={(value) => updatePreference('allow_comments', value)} />
      <Text style={styles.note}>You can still choose Public or Only me for each reel when publishing.</Text>
    </ScrollView>
  );
}

function PreferenceRow({ icon, title, description, value, disabled, onChange }: { icon: ReactNode; title: string; description: string; value: boolean; disabled: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={styles.preferenceCard}>
      <View style={styles.iconWrap}>{icon}</View>
      <View style={styles.copy}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.description}>{description}</Text></View>
      <Switch value={value} onValueChange={onChange} disabled={disabled} trackColor={{ false: Colors.surfaceLighter, true: `${Colors.primary}80` }} thumbColor={value ? Colors.primary : Colors.textMuted} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  center: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingBottom: Spacing.lg },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FontFamilies.bold, fontSize: FontSizes.xl, color: Colors.text },
  intro: { fontFamily: FontFamilies.regular, fontSize: FontSizes.md, lineHeight: 22, color: Colors.textSecondary, marginBottom: Spacing.lg },
  error: { fontFamily: FontFamilies.medium, fontSize: FontSizes.sm, color: Colors.error, backgroundColor: `${Colors.error}15`, padding: Spacing.md, borderRadius: BorderRadius.md, marginBottom: Spacing.md },
  preferenceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm },
  iconWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surfaceLight, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, marginHorizontal: Spacing.md },
  rowTitle: { fontFamily: FontFamilies.bold, fontSize: FontSizes.md, color: Colors.text },
  description: { fontFamily: FontFamilies.regular, fontSize: FontSizes.xs, lineHeight: 17, color: Colors.textMuted, marginTop: 3 },
  note: { fontFamily: FontFamilies.regular, fontSize: FontSizes.sm, lineHeight: 20, color: Colors.textMuted, marginTop: Spacing.md, textAlign: 'center' },
});
