import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Check, LockKeyhole, ShoppingBag } from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';
import { useUserVideos } from '@/lib/hooks';
import { supabase } from '@/lib/supabase';
import { Colors, BorderRadius, FontFamilies, FontSizes, Spacing } from '@/lib/theme';

export default function CreateListingScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { videos, loading } = useUserVideos(user?.id);
  const [videoId, setVideoId] = useState('');
  const [listingType, setListingType] = useState<'pay_to_watch' | 'ownership'>('pay_to_watch');
  const [price, setPrice] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    const amount = Number(price);
    if (!videoId) return setError('Choose a reel first.');
    if (!Number.isFinite(amount) || amount <= 0) return setError('Enter a price greater than zero.');
    setSaving(true); setError(null);
    const { error: saveError } = await supabase.from('marketplace_listings').insert({ video_id: videoId, listing_type: listingType, price: amount });
    setSaving(false);
    if (saveError) { setError(saveError.message.includes('duplicate') ? 'This reel is already listed.' : 'The listing could not be created.'); return; }
    router.replace('/(tabs)/shop');
  };

  return <ScrollView style={styles.container} contentContainerStyle={styles.content}>
    <View style={styles.header}><Pressable onPress={() => router.back()}><ChevronLeft size={24} color={Colors.text} /></Pressable><Text style={styles.title}>List a reel</Text><View style={{ width: 24 }} /></View>
    <Text style={styles.intro}>Choose whether viewers pay for access or transfer the reel into their account.</Text>
    <Text style={styles.label}>Your reels</Text>
    {loading ? <ActivityIndicator color={Colors.primary} /> : videos.length === 0 ? <Text style={styles.empty}>Record a reel before listing it.</Text> : videos.map((video) => <Pressable key={video.id} style={[styles.videoOption, videoId === video.id && styles.videoOptionActive]} onPress={() => setVideoId(video.id)}><View style={styles.videoIcon}><Check size={18} color={videoId === video.id ? Colors.primary : Colors.textMuted} /></View><View style={styles.videoCopy}><Text style={styles.videoTitle} numberOfLines={1}>{video.title}</Text><Text style={styles.videoMeta}>{video.view_count.toLocaleString('en-IN')} views</Text></View></Pressable>)}
    <Text style={styles.label}>Offer type</Text>
    <View style={styles.typeRow}><Pressable style={[styles.typeButton, listingType === 'pay_to_watch' && styles.typeButtonActive]} onPress={() => setListingType('pay_to_watch')}><LockKeyhole size={17} color={listingType === 'pay_to_watch' ? Colors.text : Colors.textMuted} /><Text style={[styles.typeText, listingType === 'pay_to_watch' && styles.typeTextActive]}>Pay to watch</Text></Pressable><Pressable style={[styles.typeButton, listingType === 'ownership' && styles.typeButtonActive]} onPress={() => setListingType('ownership')}><ShoppingBag size={17} color={listingType === 'ownership' ? Colors.text : Colors.textMuted} /><Text style={[styles.typeText, listingType === 'ownership' && styles.typeTextActive]}>Transfer ownership</Text></Pressable></View>
    <Text style={styles.label}>Price</Text><View style={styles.priceRow}><Text style={styles.rupee}>₹</Text><TextInput style={styles.priceInput} value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="Enter amount" placeholderTextColor={Colors.textMuted} /></View>
    {error ? <Text style={styles.error}>{error}</Text> : null}
    <Pressable style={[styles.saveButton, saving && styles.disabled]} onPress={save} disabled={saving}>{saving ? <ActivityIndicator color={Colors.text} /> : <><Check size={19} color={Colors.text} /><Text style={styles.saveText}>Publish listing</Text></>}</Pressable>
  </ScrollView>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background }, content: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingBottom: Spacing.lg }, title: { fontFamily: FontFamilies.bold, fontSize: FontSizes.xl, color: Colors.text }, intro: { fontFamily: FontFamilies.regular, fontSize: FontSizes.md, lineHeight: 22, color: Colors.textSecondary, marginBottom: Spacing.xl }, label: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.sm, marginTop: Spacing.md }, empty: { fontFamily: FontFamilies.regular, color: Colors.textMuted, paddingVertical: Spacing.md },
  videoOption: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border }, videoOptionActive: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}12` }, videoIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.surfaceLight, alignItems: 'center', justifyContent: 'center' }, videoCopy: { flex: 1, marginLeft: Spacing.sm }, videoTitle: { fontFamily: FontFamilies.bold, fontSize: FontSizes.sm, color: Colors.text }, videoMeta: { fontFamily: FontFamilies.regular, fontSize: FontSizes.xs, color: Colors.textMuted, marginTop: 3 },
  typeRow: { flexDirection: 'row', gap: Spacing.sm }, typeButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, paddingVertical: Spacing.md, borderWidth: 1, borderColor: Colors.border }, typeButtonActive: { backgroundColor: Colors.primary, borderColor: Colors.primary }, typeText: { fontFamily: FontFamilies.medium, fontSize: FontSizes.xs, color: Colors.textMuted }, typeTextActive: { color: Colors.text }, priceRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: Spacing.md }, rupee: { fontFamily: FontFamilies.bold, fontSize: FontSizes.lg, color: Colors.text }, priceInput: { flex: 1, color: Colors.text, fontFamily: FontFamilies.medium, fontSize: FontSizes.lg, paddingVertical: Spacing.md, paddingLeft: Spacing.sm }, error: { fontFamily: FontFamilies.medium, color: Colors.error, fontSize: FontSizes.sm, marginTop: Spacing.md }, saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, borderRadius: BorderRadius.full, paddingVertical: Spacing.md, marginTop: Spacing.xl }, saveText: { fontFamily: FontFamilies.bold, fontSize: FontSizes.md, color: Colors.text }, disabled: { opacity: 0.6 },
});
