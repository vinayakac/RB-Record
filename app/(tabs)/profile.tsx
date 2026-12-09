import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  FlatList,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Settings,
  BadgeCheck,
  Play,
  Heart,
  Eye,
  Edit3,
  Grid3x3,
  Wallet,
  Clock,
  History,
  TrendingUp,
  Share2,
} from 'lucide-react-native';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useUserVideos, formatViews, formatDuration } from '@/lib/hooks';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';
import { VideoWithProfile } from '@/lib/types';
import { demoVideos } from '@/lib/demo-data';

const { width } = Dimensions.get('window');
const GRID_SIZE = (width - 4) / 3;

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, signOut, loading: authLoading } = useAuth();
  const { videos, loading, refetch } = useUserVideos(user?.id);
  const [refreshing, setRefreshing] = useState(false);

  const channelVideos: VideoWithProfile[] = videos.length ? videos : demoVideos.slice(0, 2);
  const totalLikes = videos.reduce((sum, v) => sum + v.like_count, 0);
  const totalViews = videos.reduce((sum, v) => sum + v.view_count, 0);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.notSignedIn}>Please sign in to view your profile</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Channel</Text>
        <Pressable style={styles.settingsButton} onPress={() => router.push('/settings')}>
          <Settings size={22} color={Colors.text} />
        </Pressable>
      </View>

      {profile?.banner_url ? <Image source={{ uri: profile.banner_url }} style={styles.banner} /> : null}

      <View style={styles.profileSection}>
        {profile?.avatar_url ? (
          <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.placeholderAvatar]}>
            <Text style={styles.avatarText}>
              {(profile?.display_name || profile?.channel_name || 'U')[0]?.toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.displayName}>{profile?.display_name || 'Creator'}</Text>
            {profile?.is_verified && <BadgeCheck size={20} color={Colors.primary} />}
          </View>
          <Text style={styles.username}>@{profile?.username || 'creator'}</Text>
          {profile?.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{videos.length}</Text>
          <Text style={styles.statLabel}>Videos</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatViews(profile?.followers_count || 0)}</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatViews(totalViews)}</Text>
          <Text style={styles.statLabel}>Views</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatViews(totalLikes)}</Text>
          <Text style={styles.statLabel}>Likes</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Pressable
          style={styles.editButton}
          onPress={() => router.push('/edit-profile')}
        >
          <Edit3 size={16} color={Colors.text} />
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </Pressable>
        <Pressable
          style={styles.walletActionButton}
          onPress={() => router.push('/(tabs)/wallet')}
        >
          <Wallet size={16} color={Colors.accent} />
          <Text style={styles.subscriptionText}>Recharge</Text>
        </Pressable>
      </View>

      <Pressable style={styles.walletCard} onPress={() => router.push('/(tabs)/wallet')}>
        <View style={styles.walletIcon}><Wallet size={18} color={Colors.accent} /></View>
        <View style={styles.walletCopy}>
          <Text style={styles.walletTitle}>Wallet</Text>
          <Text style={styles.walletSubtitle}>Recharge for recording minutes and paid videos</Text>
        </View>
        <Text style={styles.walletAction}>Open</Text>
      </Pressable>

      <View style={styles.planBadge}>
        <Clock size={14} color={Colors.accent} />
        <Text style={styles.planBadgeText}>First 90 seconds free · ₹1 per minute after</Text>
      </View>

      <View style={styles.quickActions}>
        <Pressable style={styles.quickAction} onPress={() => router.push('/history')}><History size={17} color={Colors.primary} /><Text style={styles.quickActionText}>Watch history</Text></Pressable>
        <Pressable style={styles.quickAction} onPress={() => router.push('/trends')}><TrendingUp size={17} color={Colors.accent} /><Text style={styles.quickActionText}>Trends</Text></Pressable>
        <Pressable style={styles.quickAction} onPress={() => Share.share({ message: `Watch ${profile?.display_name || 'my'} reels on Reelbox.` })}><Share2 size={17} color={Colors.success} /><Text style={styles.quickActionText}>Share</Text></Pressable>
      </View>
      <View style={styles.tabsRow}>
        <View style={styles.tabActive}>
          <Grid3x3 size={18} color={Colors.text} />
          <Text style={styles.tabActiveText}>Channel videos</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: Spacing.xl }} />
      ) : channelVideos.length === 0 ? (
        <View style={styles.emptyVideos}>
          <Play size={48} color={Colors.textMuted} />
          <Text style={styles.emptyVideosTitle}>No reels yet</Text>
          <Text style={styles.emptyVideosText}>
            Tap the Record button to create your first reel
          </Text>
        </View>
      ) : (
        <FlatList
          data={channelVideos}
          numColumns={3}
          scrollEnabled={false}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.grid}
          renderItem={({ item }: { item: VideoWithProfile }) => (
            <Pressable
              style={styles.gridItem}
              onPress={() => router.push(`/video/${item.id}`)}
            >
              {item.thumbnail_url ? (
                <Image source={{ uri: item.thumbnail_url }} style={styles.gridThumb} />
              ) : (
                <View style={[styles.gridThumb, styles.placeholderThumb]}>
                  <Play size={22} color={Colors.textMuted} />
                </View>
              )}
              <View style={styles.gridOverlay}>
                <Text style={styles.gridDuration}>{formatDuration(item.duration_seconds)}</Text>
                <View style={styles.gridViewsRow}>
                  <Eye size={10} color={Colors.text} />
                  <Text style={styles.gridViews}>{formatViews(item.view_count)}</Text>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}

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
  notSignedIn: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.textMuted,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: 50,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxl,
    color: Colors.text,
  },
  walletCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  walletIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${Colors.accent}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletCopy: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  walletTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  walletSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  walletAction: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.accent,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: `${Colors.accent}15`,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  planBadgeText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.xs,
    color: Colors.accent,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  banner: {
    width: '100%',
    height: 120,
    backgroundColor: Colors.surfaceLight,
  },
  profileSection: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  placeholderAvatar: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxl,
    color: Colors.text,
  },
  profileInfo: {
    flex: 1,
    marginLeft: Spacing.md,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  displayName: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xl,
    color: Colors.text,
  },
  username: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  bio: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  statLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
  },
  actionRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  editButtonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  walletActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: `${Colors.accent}20`,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  subscriptionText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.accent,
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  quickAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
  },
  quickActionText: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    color: Colors.textSecondary,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabActiveText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  emptyVideos: {
    alignItems: 'center',
    paddingTop: Spacing.xxl * 2,
    paddingHorizontal: Spacing.xl,
  },
  emptyVideosTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  emptyVideosText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  grid: {
    paddingBottom: Spacing.md,
  },
  gridItem: {
    width: GRID_SIZE,
    height: GRID_SIZE * 1.3,
    margin: 2,
    position: 'relative',
  },
  gridThumb: {
    width: '100%',
    height: '100%',
  },
  placeholderThumb: {
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.overlay,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gridDuration: {
    fontFamily: FontFamilies.medium,
    fontSize: 10,
    color: Colors.text,
  },
  gridViewsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  gridViews: {
    fontFamily: FontFamilies.regular,
    fontSize: 10,
    color: Colors.text,
  },
});
