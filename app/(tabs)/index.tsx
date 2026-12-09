import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Search, TrendingUp, Flame, Bell } from 'lucide-react-native';
import { VideoFeed } from '@/components/VideoFeed';
import { useVideos, useCategories } from '@/lib/hooks';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';
import { Category } from '@/lib/types';

export default function HomeScreen() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);
  const { videos, loading, refetch } = useVideos(activeCategory);
  const { categories } = useCategories();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Reelbox</Text>
        <View style={styles.headerActions}>
          <Pressable style={styles.searchButton} onPress={() => router.push('/discover')}>
            <Search size={22} color={Colors.text} strokeWidth={2} />
          </Pressable>
          <Pressable style={styles.searchButton} onPress={() => router.push('/history')}>
            <Bell size={22} color={Colors.text} strokeWidth={2} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryScrollContent}
      >
        <Pressable
          style={[styles.categoryPill, !activeCategory && styles.categoryPillActive]}
          onPress={() => setActiveCategory(undefined)}
        >
          <Flame size={14} color={!activeCategory ? Colors.text : Colors.textMuted} />
          <Text style={[styles.categoryPillText, !activeCategory && styles.categoryPillTextActive]}>
            For You
          </Text>
        </Pressable>
        {categories.map((cat: Category) => (
          <Pressable
            key={cat.id}
            style={[
              styles.categoryPill,
              activeCategory === cat.slug && { backgroundColor: `${cat.color}30`, borderColor: cat.color },
            ]}
            onPress={() => setActiveCategory(activeCategory === cat.slug ? undefined : cat.slug)}
          >
            <Text
              style={[
                styles.categoryPillText,
                activeCategory === cat.slug && { color: cat.color },
              ]}
            >
              {cat.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.trendingBar}>
        <TrendingUp size={16} color={Colors.primary} />
        <Text style={styles.trendingText}>Trending Now</Text>
      </View>

      <VideoFeed videos={videos} loading={loading} onRefresh={refetch} />
    </View>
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
    paddingHorizontal: Spacing.md,
    paddingTop: 50,
    paddingBottom: Spacing.sm,
  },
  logo: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxl,
    color: Colors.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryScroll: {
    height: 72,
    minHeight: 72,
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: Spacing.md,
  },
  categoryScrollContent: {
    minHeight: 72,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  categoryPill: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryPillText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  categoryPillTextActive: {
    color: Colors.text,
  },
  trendingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  trendingText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
});
