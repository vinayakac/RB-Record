import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BadgeCheck, Check, Clapperboard, CloudSun, GraduationCap, Search, ShoppingBag, Sparkles, Trophy, X } from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { formatDuration, formatTimeAgo, formatViews, useCategories, useUserVideos } from '@/lib/hooks';
import { supabase } from '@/lib/supabase';
import { Category, MarketplaceListing } from '@/lib/types';
import { BorderRadius, Colors, FontFamilies, FontSizes, Spacing } from '@/lib/theme';

const categoryIcons = { Trophy, Clapperboard, GraduationCap, CloudSun, Sparkles };

export default function ShopScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { videos } = useUserVideos(user?.id);
  const { categories } = useCategories();
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);

  const loadListings = useCallback(async () => {
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from('marketplace_listings')
      .select('*, videos(id, title, thumbnail_url, duration_seconds, view_count, created_at, category_id)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    if (queryError) {
      setError('Shop listings could not be loaded.');
      setListings([]);
    } else {
      const rows = (data || []) as unknown as Array<MarketplaceListing & { seller_id: string }>;
      const sellerIds = [...new Set(rows.map((row) => row.seller_id))];
      const { data: sellers } = sellerIds.length
        ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', sellerIds)
        : { data: [] };
      const sellerMap = new Map((sellers || []).map((seller: any) => [seller.user_id, seller]));
      setListings(rows.map((row) => ({ ...row, seller: sellerMap.get(row.seller_id) || null })));
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadListings(); }, [loadListings]);

  const ownedVideoIds = useMemo(() => new Set(videos.map((video) => video.id)), [videos]);
  const displayListings = useMemo(() => {
    const byVideo = new Map<string, MarketplaceListing>();
    listings.forEach((listing) => {
      const existing = byVideo.get(listing.video_id);
      if (!existing || listing.listing_type === 'pay_to_watch') byVideo.set(listing.video_id, listing);
    });
    return [...byVideo.values()];
  }, [listings]);
  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return displayListings.filter((listing) => {
      const video = listing.videos;
      const category = (video as (typeof video & { category_id?: string | null }) | null)?.category_id;
      const categoryMatch = !activeCategory || category === activeCategory;
      const text = [video?.title, listing.seller?.display_name, listing.seller?.username]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return categoryMatch && (!query || text.includes(query));
    });
  }, [activeCategory, displayListings, search]);

  const ownershipListing = selectedListing ? listings.find((listing) => listing.video_id === selectedListing.video_id && listing.listing_type === 'ownership') : null;
  const watchListing = selectedListing ? listings.find((listing) => listing.video_id === selectedListing.video_id && listing.listing_type === 'pay_to_watch') : null;

  const renderListing = (listing: MarketplaceListing, fullCard: boolean) => {
    const video = listing.videos;
    return <Pressable key={listing.id} style={[styles.card, fullCard ? styles.fullCard : styles.gridCard]} onPress={() => setSelectedListing(listing)}>
      <View style={[styles.thumbnailFrame, fullCard ? styles.fullThumbnailFrame : styles.gridThumbnailFrame]}>
        {video?.thumbnail_url ? <Image source={{ uri: video.thumbnail_url }} style={styles.thumbnail} /> : <View style={[styles.thumbnail, styles.placeholder]}><ShoppingBag size={28} color={Colors.textMuted} /></View>}
        <View style={styles.priceBadge}><Text style={styles.priceBadgeText}>₹{Number(listing.price).toFixed(0)}</Text></View>
        <View style={styles.durationBadge}><Text style={styles.durationText}>{formatDuration(video?.duration_seconds || 0)}</Text></View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.creatorRow}>{listing.seller?.avatar_url ? <Image source={{ uri: listing.seller.avatar_url }} style={styles.avatar} /> : <View style={[styles.avatar, styles.avatarPlaceholder]}><Text style={styles.avatarLetter}>{(listing.seller?.display_name || 'C')[0]}</Text></View>}<Text style={styles.creator} numberOfLines={1}>{listing.seller?.display_name || 'Creator'}</Text>{listing.seller?.is_verified ? <BadgeCheck size={14} color={Colors.primary} /> : null}</View>
        <Text style={styles.cardTitle} numberOfLines={2}>{video?.title || 'Premium reel'}</Text>
        <Text style={styles.cardMeta} numberOfLines={1}>{formatViews(video?.view_count || 0)} views · {formatTimeAgo(video?.created_at || listing.created_at)}</Text>
      </View>
    </Pressable>;
  };

  const purchase = async (listing: MarketplaceListing) => {
    if (!user) return;
    setBuyingId(listing.id);
    const { data, error: purchaseError } = await supabase.rpc('purchase_marketplace_listing', { p_listing_id: listing.id });
    setBuyingId(null);
    if (purchaseError) {
      setError(purchaseError.message.includes('balance') ? 'Your wallet balance is too low. Recharge before purchasing.' : 'This listing could not be purchased.');
      return;
    }
    setSelectedListing(null);
    const result = data as { video_id?: string } | null;
    if (result?.video_id) router.push(`/video/${result.video_id}`);
    await loadListings();
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}><Text style={styles.title}>Shop</Text></View>
      <View style={styles.searchBox}><Search size={18} color={Colors.textMuted} /><TextInput style={styles.searchInput} value={search} onChangeText={setSearch} placeholder="Search reels, hashtags, creators..." placeholderTextColor={Colors.textMuted} />{search.length > 0 ? <Pressable onPress={() => setSearch('')}><X size={18} color={Colors.textMuted} /></Pressable> : null}</View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        <Pressable style={[styles.categoryPill, !activeCategory && styles.categoryPillActive]} onPress={() => setActiveCategory(undefined)}><Text style={[styles.categoryPillText, !activeCategory && styles.categoryPillTextActive]}>All</Text></Pressable>
        {categories.map((category: Category) => { const Icon = categoryIcons[category.icon_name as keyof typeof categoryIcons] || Sparkles; return <Pressable key={category.id} style={[styles.categoryPill, activeCategory === category.id && { backgroundColor: `${category.color}35`, borderColor: category.color }]} onPress={() => setActiveCategory(activeCategory === category.id ? undefined : category.id)}><Icon size={15} color={activeCategory === category.id ? category.color : Colors.textMuted} /><Text style={[styles.categoryPillText, activeCategory === category.id && { color: category.color }]}>{category.name}</Text></Pressable>; })}
      </ScrollView>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <ActivityIndicator style={styles.loading} size="large" color={Colors.primary} /> : null}
      {!loading && filteredListings.length === 0 ? <View style={styles.empty}><ShoppingBag size={34} color={Colors.textMuted} /><Text style={styles.emptyTitle}>Nothing listed yet</Text><Text style={styles.emptyText}>Paid videos will appear here.</Text></View> : null}
      <View style={styles.listingGrid}>{filteredListings.map((listing) => renderListing(listing, false))}</View>
    </ScrollView>
      <Modal visible={selectedListing !== null} transparent animationType="slide" onRequestClose={() => setSelectedListing(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Pressable style={styles.modalClose} onPress={() => setSelectedListing(null)}><X size={22} color={Colors.text} /></Pressable>
            {selectedListing?.videos?.thumbnail_url ? <Image source={{ uri: selectedListing.videos.thumbnail_url }} style={styles.modalThumbnail} /> : null}
            <Text style={styles.modalEyebrow}>PREMIUM VIDEO</Text>
            <Text style={styles.modalTitle}>{selectedListing?.videos?.title || 'Premium reel'}</Text>
            <Text style={styles.modalDescription}>Choose how you want to access this video.</Text>
            {watchListing ? <Pressable style={styles.primaryAction} onPress={() => purchase(watchListing)} disabled={buyingId !== null || ownedVideoIds.has(watchListing.video_id)}><Check size={17} color={Colors.text} /><Text style={styles.primaryActionText}>{ownedVideoIds.has(watchListing.video_id) ? 'Already unlocked' : `Pay and continue · ₹${Number(watchListing.price).toFixed(0)}`}</Text></Pressable> : null}
            {ownershipListing ? <Pressable style={styles.ownershipAction} onPress={() => purchase(ownershipListing)} disabled={buyingId !== null || ownedVideoIds.has(ownershipListing.video_id)}><Text style={styles.ownershipActionText}>{ownedVideoIds.has(ownershipListing.video_id) ? 'Already owned' : `Ownership · ₹${Number(ownershipListing.price).toFixed(0)}`}</Text></Pressable> : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 52, paddingBottom: Spacing.md },
  title: { fontFamily: FontFamilies.bold, fontSize: FontSizes.xxl, color: Colors.text, marginTop: 4 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  searchInput: { flex: 1, fontFamily: FontFamilies.regular, fontSize: FontSizes.md, color: Colors.text, paddingVertical: Spacing.sm, marginLeft: Spacing.sm },
  categoryRow: { gap: Spacing.sm, paddingVertical: Spacing.xs, marginBottom: Spacing.md },
  categoryPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  categoryPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  categoryPillText: { fontFamily: FontFamilies.medium, fontSize: FontSizes.xs, color: Colors.textMuted },
  categoryPillTextActive: { color: Colors.text },
  error: { fontFamily: FontFamilies.medium, color: Colors.error, fontSize: FontSizes.sm, marginBottom: Spacing.md },
  loading: { marginVertical: Spacing.xl },
  empty: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.xl, marginTop: Spacing.md },
  emptyTitle: { fontFamily: FontFamilies.bold, fontSize: FontSizes.lg, color: Colors.text, marginTop: Spacing.md },
  emptyText: { fontFamily: FontFamilies.regular, fontSize: FontSizes.sm, color: Colors.textMuted, marginTop: Spacing.xs },
  listingGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: Spacing.sm },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, overflow: 'hidden', marginBottom: Spacing.md },
  gridCard: { width: '48%' },
  fullCard: { width: '48%' },
  thumbnailFrame: { position: 'relative', width: '100%' },
  gridThumbnailFrame: { aspectRatio: 9 / 14 },
  fullThumbnailFrame: { aspectRatio: 16 / 9 },
  thumbnail: { width: '100%', height: '100%' },
  placeholder: { backgroundColor: Colors.surfaceLight, alignItems: 'center', justifyContent: 'center' },
  priceBadge: { position: 'absolute', left: '50%', top: '44%', transform: [{ translateX: -24 }], backgroundColor: Colors.primary, paddingHorizontal: Spacing.sm, paddingVertical: 5, borderRadius: BorderRadius.full },
  priceBadgeText: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.text },
  durationBadge: { position: 'absolute', right: Spacing.sm, bottom: Spacing.sm, backgroundColor: Colors.overlay, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  durationText: { fontFamily: FontFamilies.medium, fontSize: 10, color: Colors.text },
  cardBody: { padding: Spacing.sm },
  cardTitle: { fontFamily: FontFamilies.regular, fontSize: FontSizes.sm, lineHeight: 19, color: Colors.text, marginTop: Spacing.xs },
  cardMeta: { fontFamily: FontFamilies.regular, fontSize: FontSizes.xs, color: Colors.textMuted, marginTop: 3 },
  creatorRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  avatar: { width: 20, height: 20, borderRadius: 10 },
  avatarPlaceholder: { backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { fontFamily: FontFamilies.bold, fontSize: 9, color: Colors.text },
  creator: { flex: 1, fontFamily: FontFamilies.regular, fontSize: 10, color: Colors.textSecondary },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: Spacing.xxl },
  modalClose: { alignSelf: 'flex-end', width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  modalThumbnail: { width: '100%', height: 190, borderRadius: BorderRadius.lg, marginBottom: Spacing.md },
  modalEyebrow: { fontFamily: FontFamilies.bold, fontSize: FontSizes.xs, color: Colors.primary, letterSpacing: 1, marginBottom: Spacing.xs },
  modalTitle: { fontFamily: FontFamilies.bold, fontSize: FontSizes.xl, color: Colors.text },
  modalDescription: { fontFamily: FontFamilies.regular, fontSize: FontSizes.sm, lineHeight: 20, color: Colors.textSecondary, marginTop: Spacing.sm },
  primaryAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: Colors.primary, borderRadius: BorderRadius.full, paddingVertical: Spacing.md, marginTop: Spacing.lg },
  primaryActionText: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.text },
  ownershipAction: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.accent, borderRadius: BorderRadius.full, paddingVertical: Spacing.md, marginTop: Spacing.sm },
  ownershipActionText: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.accent },
});
