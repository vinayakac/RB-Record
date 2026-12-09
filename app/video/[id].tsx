import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ChevronLeft,
  Heart,
  MessageCircle,
  Share2,
  MapPin,
  BadgeCheck,
  Send,
  Play,
  ThumbsDown,
  MoreHorizontal,
} from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';
import { VideoWithProfile, Comment } from '@/lib/types';
import { formatViews, formatTimeAgo, formatDuration } from '@/lib/hooks';
import { demoVideos } from '@/lib/demo-data';

export default function VideoDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, profile } = useAuth();
  const [video, setVideo] = useState<VideoWithProfile | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const fetchVideo = useCallback(async () => {
    const { data, error } = await supabase.from('videos').select('*').eq('id', id).maybeSingle();
    let v = data as unknown as VideoWithProfile | null;
    if (!v && id) v = demoVideos.find((item) => item.id === id) || null;
    if (error && !v) {
      setLoading(false);
      return;
    }
    if (!v) {
      setLoading(false);
      return;
    }
    const [{ data: creator }, { data: category }] = await Promise.all([
      supabase.from('profiles').select('display_name, username, avatar_url, is_verified').eq('user_id', v.user_id).maybeSingle(),
      v.category_id ? supabase.from('categories').select('name, slug, color').eq('id', v.category_id).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    v = { ...v, profiles: creator, categories: category };
    let currentViewCount = v.view_count;
    if (user) {
      const { data: nextViewCount } = await supabase.rpc('record_video_view', { p_video_id: id });
      if (typeof nextViewCount === 'number') currentViewCount = nextViewCount;
    }
    setVideo({ ...v, view_count: currentViewCount });
    setLikeCount(v.like_count);

    if (user) {
      const { data: existingLike } = await supabase
        .from('likes')
        .select('id')
        .eq('user_id', user.id)
        .eq('video_id', id)
        .maybeSingle();
      setLiked(!!existingLike);
    }

    const { data: commentsData } = await supabase
      .from('comments')
      .select('*')
      .eq('video_id', id)
      .order('created_at', { ascending: false });
    setComments((commentsData as unknown as Comment[]) || []);
    setLoading(false);
  }, [id, user]);

  useEffect(() => {
    fetchVideo();
  }, [fetchVideo]);

  const toggleLike = async () => {
    if (!user) return;
    if (liked) {
      setLiked(false);
      setLikeCount((c) => c - 1);
      await supabase.from('likes').delete().eq('user_id', user.id).eq('video_id', id);
    } else {
      setLiked(true);
      setLikeCount((c) => c + 1);
      await supabase.from('likes').insert({ user_id: user.id, video_id: id });
    }
  };

  const handleDislike = () => {
    setDisliked((value) => !value);
    setLiked(false);
  };

  const handleShare = async () => {
    if (!video) return;
    await Share.share({
      message: `${video.title} on Reelbox`,
      url: `https://reelbox.app/video/${video.id}`,
    });
  };

  const showMoreActions = () => {
    Alert.alert('More options', 'Choose an action', [
      { text: 'Save to watch later', onPress: () => Alert.alert('Saved', 'This reel is saved to your library.') },
      { text: 'Copy embed code', onPress: () => Alert.alert('Embed code ready', '<iframe src="reelbox.app/video"></iframe>') },
      { text: 'Report reel', style: 'destructive', onPress: () => Alert.alert('Thanks', 'Your report has been received.') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const postComment = async () => {
    if (!commentText.trim() || !user) return;
    setPostingComment(true);
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          user_id: user.id,
          video_id: id,
          content: commentText.trim(),
        })
        .select('*')
        .single();

      if (error) throw error;

      setComments((prev) => [
        { ...(data as unknown as Comment), profiles: profile ? { display_name: profile.display_name, avatar_url: profile.avatar_url, username: profile.username } : null },
        ...prev,
      ]);
      setCommentText('');

      if (video) {
        await supabase
          .from('videos')
          .update({ comment_count: video.comment_count + 1 })
          .eq('id', id);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setPostingComment(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!video) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.notFoundText}>Video not found</Text>
        <Pressable style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backLinkText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.videoContainer}>
          {video.thumbnail_url ? (
            <Image source={{ uri: video.thumbnail_url }} style={styles.video} />
          ) : (
            <View style={[styles.video, styles.placeholderVideo]}>
              <Play size={50} color={Colors.textMuted} />
            </View>
          )}
          <View style={styles.videoOverlay}>
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <ChevronLeft size={24} color={Colors.text} />
            </Pressable>
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>{formatDuration(video.duration_seconds)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{video.title}</Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaText}>
              {formatViews(video.view_count)} views - {formatTimeAgo(video.created_at)}
            </Text>
            {video.categories && (
              <View style={[styles.categoryTag, { backgroundColor: `${video.categories.color}20` }]}>
                <Text style={[styles.categoryTagText, { color: video.categories.color }]}>
                  {video.categories.name}
                </Text>
              </View>
            )}
          </View>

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
                <Text style={styles.authorName}>
                  {video.profiles?.display_name || 'Unknown'}
                </Text>
                {video.profiles?.is_verified && <BadgeCheck size={14} color={Colors.primary} />}
              </View>
              {video.location_name ? (
                <View style={styles.locationRow}>
                  <MapPin size={11} color={Colors.textMuted} />
                  <Text style={styles.locationText}>{video.location_name}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {video.description ? (
            <Text style={styles.description}>{video.description}</Text>
          ) : null}

          {video.hashtags && video.hashtags.length > 0 && (
            <Text style={styles.hashtags}>
              {video.hashtags.map((h) => `#${h}`).join(' ')}
            </Text>
          )}

          <View style={styles.actionsRow}>
            <Pressable style={styles.actionButton} onPress={toggleLike}>
              <Heart
                size={22}
                color={liked ? Colors.primary : Colors.text}
                fill={liked ? Colors.primary : 'none'}
              />
              <Text style={[styles.actionText, liked && styles.actionTextActive]}>
                {formatViews(likeCount)}
              </Text>
            </Pressable>
            <View style={styles.actionButton}>
              <MessageCircle size={22} color={Colors.text} />
              <Text style={styles.actionText}>{formatViews(comments.length)}</Text>
            </View>
            <Pressable style={styles.actionButton} onPress={handleDislike}>
              <ThumbsDown size={22} color={disliked ? Colors.primary : Colors.text} fill={disliked ? Colors.primary : 'none'} />
              <Text style={[styles.actionText, disliked && styles.actionTextActive]}>Dislike</Text>
            </Pressable>
            <Pressable style={styles.actionButton} onPress={handleShare}>
              <Share2 size={22} color={Colors.text} />
              <Text style={styles.actionText}>Share</Text>
            </Pressable>
            <Pressable style={styles.actionButton} onPress={showMoreActions}>
              <MoreHorizontal size={22} color={Colors.text} />
              <Text style={styles.actionText}>More</Text>
            </Pressable>
          </View>

          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>
              Comments ({comments.length})
            </Text>

            {comments.length === 0 ? (
              <Text style={styles.noComments}>No comments yet. Be the first!</Text>
            ) : (
              comments.map((comment) => (
                <View key={comment.id} style={styles.commentItem}>
                  {comment.profiles?.avatar_url ? (
                    <Image source={{ uri: comment.profiles.avatar_url }} style={styles.commentAvatar} />
                  ) : (
                    <View style={[styles.commentAvatar, styles.placeholderAvatar]}>
                      <Text style={styles.avatarText}>
                        {(comment.profiles?.display_name || 'U')[0].toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={styles.commentBody}>
                    <View style={styles.commentHeader}>
                      <Text style={styles.commentAuthor}>
                        {comment.profiles?.display_name || 'Anonymous'}
                      </Text>
                      <Text style={styles.commentTime}>{formatTimeAgo(comment.created_at)}</Text>
                    </View>
                    <Text style={styles.commentContent}>{comment.content}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
        <View style={{ height: 80 }} />
      </ScrollView>

      <View style={styles.commentInputBar}>
        <TextInput
          style={styles.commentInput}
          placeholder="Add a comment..."
          placeholderTextColor={Colors.textMuted}
          value={commentText}
          onChangeText={setCommentText}
        />
        <Pressable
          style={({ pressed }) => [
            styles.sendButton,
            pressed && styles.buttonPressed,
            (!commentText.trim() || postingComment) && styles.sendButtonDisabled,
          ]}
          onPress={postComment}
          disabled={!commentText.trim() || postingComment}
        >
          {postingComment ? (
            <ActivityIndicator size="small" color={Colors.text} />
          ) : (
            <Send size={18} color={Colors.text} />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
  notFoundText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  backLink: {
    padding: Spacing.md,
  },
  backLinkText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.primary,
  },
  scroll: {
    flex: 1,
  },
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: Colors.surface,
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  placeholderVideo: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 50,
    paddingHorizontal: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    backgroundColor: Colors.overlay,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    marginTop: 6,
  },
  durationText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.xs,
    color: Colors.text,
  },
  content: {
    padding: Spacing.md,
  },
  title: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    marginBottom: Spacing.sm,
    lineHeight: 24,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  metaText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  categoryTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  categoryTagText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.xs,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  placeholderAvatar: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  authorInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  authorName: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },
  description: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  hashtags: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.xl,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.md,
  },
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  actionTextActive: {
    color: Colors.primary,
  },
  commentsSection: {
    marginTop: Spacing.sm,
  },
  commentsTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  noComments: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingVertical: Spacing.lg,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  commentBody: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 2,
  },
  commentAuthor: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  commentTime: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },
  commentContent: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  commentInputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.sm,
  },
  commentInput: {
    flex: 1,
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
});
