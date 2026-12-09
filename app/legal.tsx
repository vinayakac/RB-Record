import { ScrollView, StyleSheet, Text, Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { BorderRadius, Colors, FontFamilies, FontSizes, Spacing } from '@/lib/theme';

const CONTENT: Record<string, { title: string; paragraphs: string[] }> = {
  about: { title: 'About Reelbox', paragraphs: ['Reelbox is a home for original short-form stories, discoveries, and conversations.', 'Create a profile, record a reel, add context and location, then share it with the community. Watching is free for everyone.'] },
  help: { title: 'Help & Support', paragraphs: ['For recording issues, check camera and microphone permissions, then return to the Record tab.', 'For account, wallet, or subscription questions, open the matching section from your Profile. If a payment looks incorrect, keep the transaction details visible when contacting support.'] },
  terms: { title: 'Terms of Service', paragraphs: ['Use Reelbox respectfully and only publish content you own or have permission to share.', 'Do not upload harmful, illegal, deceptive, or abusive content. You are responsible for the reels and profile information you publish.'] },
  privacy: { title: 'Privacy Policy', paragraphs: ['Reelbox stores the profile, reels, wallet activity, and preferences needed to provide the service.', 'You control your profile details, reel visibility, comments, and notification preferences. Location is only attached to a reel when you allow location access while recording.'] },
};

export default function LegalScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type?: string }>();
  const content = CONTENT[type || 'about'] || CONTENT.about;
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}><Pressable style={styles.backButton} onPress={() => router.back()}><ChevronLeft size={24} color={Colors.text} /></Pressable><Text style={styles.title}>{content.title}</Text><View style={styles.backButton} /></View>
      {content.paragraphs.map((paragraph) => <Text key={paragraph} style={styles.paragraph}>{paragraph}</Text>)}
      <Pressable style={styles.doneButton} onPress={() => router.back()}><Text style={styles.doneText}>Done</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingBottom: Spacing.xl },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FontFamilies.bold, fontSize: FontSizes.xl, color: Colors.text },
  paragraph: { fontFamily: FontFamilies.regular, fontSize: FontSizes.md, lineHeight: 25, color: Colors.textSecondary, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md },
  doneButton: { backgroundColor: Colors.primary, borderRadius: BorderRadius.full, paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.md },
  doneText: { fontFamily: FontFamilies.bold, fontSize: FontSizes.md, color: Colors.text },
});
