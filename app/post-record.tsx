import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, MapPin, Sparkles, Hash, Check, Upload, Trophy, Clapperboard, GraduationCap, CloudSun, Sparkles as SparklesIcon, Globe2, Lock } from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';

const CATEGORY_OPTIONS = [
  { name: 'Sports', slug: 'sports', icon: Trophy, color: '#FF6B35' },
  { name: 'Entertainment', slug: 'entertainment', icon: Clapperboard, color: '#E84855' },
  { name: 'Education', slug: 'education', icon: GraduationCap, color: '#2563EB' },
  { name: 'Weather', slug: 'weather', icon: CloudSun, color: '#0891B2' },
  { name: 'Special', slug: 'special', icon: SparklesIcon, color: '#7C3AED' },
];

const AI_SUGGESTIONS = [
  'My amazing day out!',
  'Check this out!',
  'Behind the scenes moment',
  'Something special happened today',
  "You won\u2019t believe this!",
];

export default function PostRecordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    videoUri: string;
    duration: string;
    lat: string;
    lng: string;
    locationName: string;
    overageMinutes: string;
    overageCharge: string;
  }>();
  const overageMinutes = parseInt(params.overageMinutes) || 0;
  const overageCharge = parseFloat(params.overageCharge) || 0;
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [hashtags, setHashtags] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [showAiSuggestions, setShowAiSuggestions] = useState(false);

  const handlePublish = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please add a title for your reel.');
      return;
    }

    setPublishing(true);
    try {
      const tags = hashtags
        .split(/[#,\s]+/)
        .map((t) => t.trim())
        .filter(Boolean);

      let categoryId = null;
      if (selectedCategory) {
        const { data: cat } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', selectedCategory)
          .maybeSingle();
        categoryId = cat?.id || null;
      }

      const { error } = await supabase.from('videos').insert({
        user_id: user!.id,
        title: title.trim(),
        description: description.trim(),
        category_id: categoryId,
        video_url: params.videoUri || '',
        thumbnail_url: '',
        duration_seconds: parseInt(params.duration) || 60,
        location_lat: params.lat ? parseFloat(params.lat) : null,
        location_lng: params.lng ? parseFloat(params.lng) : null,
        location_name: params.locationName || '',
        hashtags: tags,
        is_public: isPublic,
      });

      if (error) throw error;

      Alert.alert('Published!', 'Your reel is now live on Reelbox.', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (err: any) {
      Alert.alert('Publish failed', err.message || 'Could not publish your reel.');
    } finally {
      setPublishing(false);
    }
  };

  const applyAiTitle = (suggestion: string) => {
    setTitle(suggestion);
    setShowAiSuggestions(false);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <X size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Publish Reel</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.locationBanner}>
        <MapPin size={16} color={Colors.success} />
        <Text style={styles.locationText} numberOfLines={1}>
          {params.locationName || 'Location captured'}
        </Text>
        <Check size={16} color={Colors.success} />
      </View>

      <View style={styles.section}>
        <View style={styles.titleRow}>
          <Text style={styles.label}>Title</Text>
          <Pressable style={styles.aiButton} onPress={() => setShowAiSuggestions(!showAiSuggestions)}>
            <Sparkles size={14} color={Colors.accent} />
            <Text style={styles.aiButtonText}>AI Suggest</Text>
          </Pressable>
        </View>
        <TextInput
          style={styles.titleInput}
          placeholder="Give your reel a title..."
          placeholderTextColor={Colors.textMuted}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />

        {showAiSuggestions && (
          <View style={styles.aiSuggestions}>
            {AI_SUGGESTIONS.map((s, i) => (
              <Pressable
                key={i}
                style={styles.aiSuggestionItem}
                onPress={() => applyAiTitle(s)}
              >
                <Sparkles size={14} color={Colors.accent} />
                <Text style={styles.aiSuggestionText}>{s}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.descriptionInput}
          placeholder="Tell viewers about your reel..."
          placeholderTextColor={Colors.textMuted}
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={500}
          textAlignVertical="top"
        />
        <Text style={styles.charCount}>{description.length}/500</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryRow}>
          {CATEGORY_OPTIONS.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.slug;
            return (
              <Pressable
                key={cat.slug}
                style={[
                  styles.categoryChip,
                  isSelected && { backgroundColor: `${cat.color}30`, borderColor: cat.color },
                ]}
                onPress={() => setSelectedCategory(isSelected ? null : cat.slug)}
              >
                <Icon size={16} color={cat.color} />
                <Text style={[styles.categoryChipText, isSelected && { color: cat.color }]}>
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Visibility</Text>
        <View style={styles.visibilityRow}>
          <Pressable style={[styles.visibilityChip, isPublic && styles.visibilityChipActive]} onPress={() => setIsPublic(true)}>
            <Globe2 size={16} color={isPublic ? Colors.primary : Colors.textMuted} />
            <Text style={[styles.visibilityText, isPublic && styles.visibilityTextActive]}>Public</Text>
          </Pressable>
          <Pressable style={[styles.visibilityChip, !isPublic && styles.visibilityChipActive]} onPress={() => setIsPublic(false)}>
            <Lock size={16} color={!isPublic ? Colors.primary : Colors.textMuted} />
            <Text style={[styles.visibilityText, !isPublic && styles.visibilityTextActive]}>Only me</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Hashtags</Text>
        <View style={styles.hashtagInput}>
          <Hash size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.hashtagText}
            placeholder="Add hashtags like #travel #fun"
            placeholderTextColor={Colors.textMuted}
            value={hashtags}
            onChangeText={setHashtags}
          />
        </View>
      </View>

      <View style={styles.recordingInfo}>
        <View style={styles.recordingInfoRow}>
          <Text style={styles.recordingInfoLabel}>Duration</Text>
          <Text style={styles.recordingInfoValue}>
            {Math.floor(parseInt(params.duration) / 60)}:{(parseInt(params.duration) % 60).toString().padStart(2, '0')}
          </Text>
        </View>
        <View style={styles.recordingInfoRow}>
          <Text style={styles.recordingInfoLabel}>Source</Text>
          <Text style={styles.recordingInfoValue}>Recorded on Reelbox</Text>
        </View>
        <View style={styles.recordingInfoRow}>
          <Text style={styles.recordingInfoLabel}>Visibility</Text>
          <Text style={styles.recordingInfoValue}>{isPublic ? 'Public' : 'Only me'}</Text>
        </View>
        {overageMinutes > 0 && (
          <View style={styles.recordingInfoRow}>
            <Text style={styles.recordingInfoLabel}>Overage Charge</Text>
            <Text style={[styles.recordingInfoValue, { color: Colors.warning }]}>
              Rs.{overageCharge.toFixed(2)} ({overageMinutes} min extra)
            </Text>
          </View>
        )}
      </View>

      <Pressable
        style={({ pressed }) => [styles.publishButton, pressed && styles.buttonPressed, publishing && styles.buttonDisabled]}
        onPress={handlePublish}
        disabled={publishing}
      >
        {publishing ? (
          <ActivityIndicator color={Colors.text} />
        ) : (
          <>
            <Upload size={20} color={Colors.text} />
            <Text style={styles.publishButtonText}>Publish Reel</Text>
          </>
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
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xl,
    color: Colors.text,
  },
  locationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: `${Colors.success}15`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  locationText: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.success,
  },
  section: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  label: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${Colors.accent}20`,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  aiButtonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xs,
    color: Colors.accent,
  },
  titleInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.md,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  aiSuggestions: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: `${Colors.accent}40`,
  },
  aiSuggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceLight,
  },
  aiSuggestionText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
    flex: 1,
  },
  descriptionInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.text,
    minHeight: 100,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  charCount: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  visibilityRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  visibilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  visibilityChipActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}15`,
  },
  visibilityText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  visibilityTextActive: {
    color: Colors.primary,
  },
  hashtagInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  hashtagText: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.text,
    paddingVertical: Spacing.md,
  },
  recordingInfo: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  recordingInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  recordingInfoLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  recordingInfoValue: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  publishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  publishButtonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
});
