import { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { X, Camera, Check } from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, profile, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [username, setUsername] = useState(profile?.username || '');
  const [channelName, setChannelName] = useState(profile?.channel_name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [bannerUrl, setBannerUrl] = useState(profile?.banner_url || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const avatarInputRef = useRef<TextInput>(null);

  const handleSave = async () => {
    if (!displayName.trim()) {
      setMessage('Please enter a display name.');
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      if (profile) {
        const { error } = await supabase
          .from('profiles')
          .update({
            display_name: displayName.trim(),
            username: username.trim() || null,
            channel_name: channelName.trim(),
            bio: bio.trim(),
            avatar_url: avatarUrl,
            banner_url: bannerUrl,
          })
          .eq('user_id', user!.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('profiles').insert({
          user_id: user!.id,
          display_name: displayName.trim(),
          username: username.trim() || null,
          channel_name: channelName.trim(),
          bio: bio.trim(),
          avatar_url: avatarUrl,
          banner_url: bannerUrl,
        });

        if (error) throw error;
      }

      await refreshProfile();
      router.back();
    } catch {
      setMessage('Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <X size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <Pressable onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <Check size={24} color={Colors.primary} />
          )}
        </Pressable>
      </View>

      <View style={styles.avatarSection}>
        <View style={styles.avatarWrap}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.placeholderAvatar]}>
              <Text style={styles.avatarText}>
                {(displayName || 'U')[0]?.toUpperCase()}
              </Text>
            </View>
          )}
          <Pressable style={styles.cameraButton} onPress={() => avatarInputRef.current?.focus()}>
            <Camera size={18} color={Colors.text} />
          </Pressable>
        </View>
        <Text style={styles.avatarHint}>Tap to change profile photo</Text>
      </View>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            placeholderTextColor={Colors.textMuted}
            value={displayName}
            onChangeText={setDisplayName}
            maxLength={50}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="@username"
            placeholderTextColor={Colors.textMuted}
            value={username}
            onChangeText={(text) => setUsername(text.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            maxLength={30}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Channel Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Your channel name"
            placeholderTextColor={Colors.textMuted}
            value={channelName}
            onChangeText={setChannelName}
            maxLength={50}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Profile Photo URL</Text>
          <TextInput
            ref={avatarInputRef}
            style={styles.input}
            placeholder="Paste a profile image URL"
            placeholderTextColor={Colors.textMuted}
            value={avatarUrl}
            onChangeText={setAvatarUrl}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Channel Banner URL</Text>
          <TextInput
            style={styles.input}
            placeholder="Paste a banner image URL"
            placeholderTextColor={Colors.textMuted}
            value={bannerUrl}
            onChangeText={setBannerUrl}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            placeholder="Tell viewers about yourself..."
            placeholderTextColor={Colors.textMuted}
            value={bio}
            onChangeText={setBio}
            maxLength={200}
            multiline
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{bio.length}/200</Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.saveButton, pressed && styles.buttonPressed, saving && styles.buttonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color={Colors.text} />
        ) : (
          <Text style={styles.saveButtonText}>Save Changes</Text>
        )}
      </Pressable>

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
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xl,
    color: Colors.text,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  placeholderAvatar: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxxl,
    color: Colors.text,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.background,
  },
  avatarHint: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  message: { fontFamily: FontFamilies.medium, fontSize: FontSizes.sm, color: Colors.error, marginHorizontal: Spacing.md, marginBottom: Spacing.md, textAlign: 'center' },
  form: {
    paddingHorizontal: Spacing.md,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bioInput: {
    minHeight: 80,
  },
  charCount: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
  saveButton: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
});
