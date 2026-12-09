import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Heart, MessageCircle, Share2, MapPin, MoreVertical, BadgeCheck, Play } from 'lucide-react-native';
import { useState, useCallback } from 'react';
import { VideoWithProfile } from '@/lib/types';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';
import { formatViews, formatTimeAgo, formatDuration } from '@/lib/hooks';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';

interface VideoCardProps {
  video: VideoWithProfile;
}

function VideoCard({ video }: VideoCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(video.like_count);

  const toggleLike = async () => {
    if (!user) return;
    if (liked) {
      setLiked(false);
      setLikeCount((c) => c - 1);
      await supabase.from('likes').delete().eq('user_id', user.id).eq('video_id', video.id);
    } else {
      setLiked(true);
      setLikeCount((c) => c + 1);
      await supabase.from('likes').insert({ user_id: user.id, video_id: video.id });
    }
  };

  const handleShare = async () => {
    await Share.share({ message: `${video.title} on Reelbox`, url: `https://reelbox.app/video/${video.id}` });
  };

  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/video/${video.id}`)}
    >
      <View style={styles.thumbnailContainer}>
        {video.thumbnail_url ? (
          <Image source={{ uri: video.thumbnail_url }} style={styles.thumbnail} />
        ) : (
          <View style={[styles.thumbnail, styles.placeholderThumb]}>
            <Play size={40} color={Colors.textMuted} strokeWidth={1.5} />
          </View>
        )}
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(video.duration_seconds)}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.authorRow}>
          {video.profiles?.avatar_url ? (
            <Image source={{ uri: video.profiles.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.placeholderAvatar]}>
              <Text style={styles.avatarText}>
                {(video.profiles?.display_name || 'U')[0].toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.authorInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.authorName} numberOfLines={1}>
                {video.profiles?.display_name || 'Unknown'}
              </Text>
              {video.profiles?.is_verified && <BadgeCheck size={14} color={Colors.primary} />}
            </View>
            <Text style={styles.meta}>
              {formatViews(video.view_count)} views - {formatTimeAgo(video.created_at)}
            </Text>
          </View>
          <Pressable style={styles.moreButton}>
            <MoreVertical size={20} color={Colors.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.title} numberOfLines={2}>{video.title}</Text>

        {video.description ? (
          <Text style={styles.description} numberOfLines={2}>{video.description}</Text>
        ) : null}

        {video.categories && (
          <View style={[styles.categoryTag, { backgroundColor: `${video.categories.color}20` }]}>
            <Text style={[styles.categoryText, { color: video.categories.color }]}>
              {video.categories.name}
            </Text>
          </View>
        )}

        {video.location_name ? (
          <View style={styles.locationRow}>
            <MapPin size={12} color={Colors.textMuted} />
            <Text style={styles.locationText} numberOfLines={1}>{video.location_name}</Text>
          </View>
        ) : null}

        <View style={styles.actionsRow}>
          <Pressable style={styles.actionItem} onPress={toggleLike}>
            <Heart
              size={18}
              color={liked ? Colors.primary : Colors.textMuted}
              fill={liked ? Colors.primary : 'none'}
            />
            <Text style={[styles.actionText, liked && styles.actionTextActive]}>
              {formatViews(likeCount)}
            </Text>
          </Pressable>
          <Pressable
            style={styles.actionItem}
            onPress={() => router.push(`/video/${video.id}`)}
          >
            <MessageCircle size={18} color={Colors.textMuted} />
            <Text style={styles.actionText}>{formatViews(video.comment_count)}</Text>
          </Pressable>
          <Pressable style={styles.actionItem} onPress={handleShare}>
            <Share2 size={18} color={Colors.textMuted} />
            <Text style={styles.actionText}>Share</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

export function VideoFeed({ videos, loading, onRefresh }: {
  videos: VideoWithProfile[];
  loading: boolean;
  onRefresh?: () => void;
}) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await onRefresh?.();
    setRefreshing(false);
  }, [onRefresh]);

  if (loading && videos.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (videos.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No videos yet</Text>
        <Text style={styles.emptySubtitle}>Be the first to record and share!</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={videos}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <VideoCard video={item} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xl,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  list: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  thumbnailContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 16 / 9,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  placeholderThumb: {
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.overlay,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  durationText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.xs,
    color: Colors.text,
  },
  cardBody: {
    padding: Spacing.md,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  placeholderAvatar: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  authorInfo: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  authorName: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.text,
    maxWidth: 200,
  },
  meta: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 1,
  },
  moreButton: {
    padding: Spacing.xs,
  },
  title: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.text,
    marginBottom: Spacing.xs,
    lineHeight: 19,
  },
  description: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  categoryTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  categoryText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: Spacing.sm,
  },
  locationText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  actionTextActive: {
    color: Colors.primary,
  },
  separator: {
    height: Spacing.md,
  },
});
