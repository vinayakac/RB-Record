import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Search, X, Trophy, Clapperboard, GraduationCap, CloudSun, Sparkles, Play, Bell } from 'lucide-react-native';
import { useVideos, useCategories, formatViews, formatDuration, formatTimeAgo } from '@/lib/hooks';
import { VideoWithProfile, Category } from '@/lib/types';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.md * 3) / 2;

const iconMap: Record<string, any> = {
  Trophy,
  Clapperboard,
  GraduationCap,
  CloudSun,
  Sparkles,
};

export default function DiscoverScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);
  const { categories } = useCategories();
  const { videos, loading } = useVideos(activeCategory);

  const query = search.trim().toLowerCase();
  const filtered = query
    ? videos.filter((v) =>
        [v.title, v.description, v.profiles?.display_name, v.profiles?.username, v.categories?.name, ...(v.hashtags || [])]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query))
      )
    : videos;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        <Pressable style={styles.bellButton} onPress={() => router.push('/history')}>
          <Bell size={22} color={Colors.text} strokeWidth={2} />
        </Pressable>
      </View>

      <View style={styles.searchContainer}>
        <Search size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search reels, hashtags, creators..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <X size={18} color={Colors.textMuted} />
          </Pressable>
        )}
      </View>

      {!search && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryScrollContent}
        >
          {categories.map((cat: Category) => {
            const Icon = iconMap[cat.icon_name] || Sparkles;
            const isActive = activeCategory === cat.slug;
            return (
              <Pressable
                key={cat.id}
                style={[
                  styles.catCard,
                  isActive && { borderColor: cat.color, borderWidth: 2 },
                ]}
                onPress={() => setActiveCategory(isActive ? undefined : cat.slug)}
              >
                <View style={[styles.catIconWrap, { backgroundColor: `${cat.color}25` }]}>
                  <Icon size={22} color={cat.color} />
                </View>
                <Text style={styles.catName}>{cat.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {loading ? <ActivityIndicator style={styles.loading} size="large" color={Colors.primary} /> : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => (
          <Pressable
            style={styles.gridCard}
            onPress={() => router.push(`/video/${item.id}`)}
          >
            {item.thumbnail_url ? (
              <Image source={{ uri: item.thumbnail_url }} style={styles.gridThumb} />
            ) : (
              <View style={[styles.gridThumb, styles.placeholderThumb]}>
                <Play size={28} color={Colors.textMuted} />
              </View>
            )}
            <View style={styles.gridDurationBadge}>
              <Text style={styles.gridDurationText}>{formatDuration(item.duration_seconds)}</Text>
            </View>
            <View style={styles.gridInfo}>
              <View style={styles.creatorRow}>
                {item.profiles?.avatar_url ? <Image source={{ uri: item.profiles.avatar_url }} style={styles.creatorAvatar} /> : <View style={[styles.creatorAvatar, styles.creatorAvatarPlaceholder]}><Text style={styles.creatorInitial}>{(item.profiles?.display_name || 'C')[0]}</Text></View>}
                <Text style={styles.creatorName} numberOfLines={1}>{item.profiles?.display_name || 'Creator'}</Text>
              </View>
              <Text style={styles.gridTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.gridMeta} numberOfLines={1}>
                {formatViews(item.view_count)} views
              </Text>
              <Text style={styles.gridTime}>{formatTimeAgo(item.created_at)} · {formatDuration(item.duration_seconds)}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              {search ? 'No results found' : 'No videos yet'}
            </Text>
            <Text style={styles.emptyText}>
              {search ? `Try a different search term` : 'Videos will appear here'}
            </Text>
          </View>
        }
      />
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
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxl,
    color: Colors.text,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  categoryScroll: {
    height: 116,
    minHeight: 116,
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: Spacing.md,
  },
  categoryScrollContent: {
    minHeight: 116,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
    alignItems: 'center',
  },
  catCard: {
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    width: 96,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
  },
  catIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  catName: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  grid: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  gridRow: {
    gap: Spacing.md,
  },
  gridCard: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  gridThumb: {
    width: '100%',
    aspectRatio: 9 / 14,
  },
  placeholderThumb: {
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridDurationBadge: {
    position: 'absolute',
    top: Spacing.xs,
    right: Spacing.xs,
    backgroundColor: Colors.overlay,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  gridDurationText: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    color: Colors.text,
  },
  gridInfo: {
    padding: Spacing.sm,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  creatorAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  creatorAvatarPlaceholder: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  creatorInitial: {
    fontFamily: FontFamilies.bold,
    fontSize: 9,
    color: Colors.text,
  },
  creatorName: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: 10,
    color: Colors.textSecondary,
  },
  gridTitle: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
    marginBottom: 2,
    lineHeight: 18,
  },
  gridMeta: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },
  loading: {
    marginVertical: Spacing.md,
  },
  gridTime: {
    fontFamily: FontFamilies.regular,
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 3,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: Spacing.xxl,
  },
  emptyTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  emptyText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
});
