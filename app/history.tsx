import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, History } from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { formatTimeAgo } from '@/lib/hooks';
import { supabase } from '@/lib/supabase';
import { Colors, BorderRadius, FontFamilies, FontSizes, Spacing } from '@/lib/theme';

type HistoryRow = { video_id: string; watched_at: string; videos: { id: string; title: string; thumbnail_url: string; description: string } | null };

export default function HistoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { if (!user) return; supabase.from('watch_history').select('video_id, watched_at, videos(id, title, thumbnail_url, description)').eq('user_id', user.id).order('watched_at', { ascending: false }).then(({ data }) => { setRows((data || []) as unknown as HistoryRow[]); setLoading(false); }); }, [user]);
  return <ScrollView style={styles.container} contentContainerStyle={styles.content}><View style={styles.header}><Pressable onPress={() => router.back()}><ChevronLeft size={24} color={Colors.text} /></Pressable><Text style={styles.title}>Watch history</Text><View style={{ width: 24 }} /></View>{loading ? <ActivityIndicator color={Colors.primary} /> : rows.length === 0 ? <View style={styles.empty}><History size={36} color={Colors.textMuted} /><Text style={styles.emptyTitle}>Nothing watched yet</Text><Text style={styles.emptyText}>Reels you open will appear here.</Text></View> : rows.map((row) => <Pressable key={row.video_id} style={styles.row} onPress={() => router.push(`/video/${row.video_id}`)}>{row.videos?.thumbnail_url ? <Image source={{ uri: row.videos.thumbnail_url }} style={styles.thumb} /> : <View style={[styles.thumb, styles.placeholder]} />}<View style={styles.copy}><Text style={styles.rowTitle} numberOfLines={2}>{row.videos?.title || 'Reel'}</Text><Text style={styles.meta}>Watched {formatTimeAgo(row.watched_at)}</Text></View></Pressable>)}</ScrollView>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.background }, content: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl }, header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingBottom: Spacing.lg }, title: { fontFamily: FontFamilies.bold, fontSize: FontSizes.xl, color: Colors.text }, row: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.sm, marginBottom: Spacing.sm }, thumb: { width: 112, height: 76, borderRadius: BorderRadius.md }, placeholder: { backgroundColor: Colors.surfaceLight }, copy: { flex: 1, paddingLeft: Spacing.sm, justifyContent: 'center' }, rowTitle: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.text }, meta: { fontFamily: FontFamilies.regular, fontSize: FontSizes.xs, color: Colors.textMuted, marginTop: 5 }, empty: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.xl, marginTop: Spacing.lg }, emptyTitle: { fontFamily: FontFamilies.bold, fontSize: FontSizes.lg, color: Colors.text, marginTop: Spacing.md }, emptyText: { fontFamily: FontFamilies.regular, fontSize: FontSizes.sm, color: Colors.textMuted, marginTop: 4 } });
