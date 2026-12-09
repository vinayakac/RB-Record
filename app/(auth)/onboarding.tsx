import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Video, MapPin, Zap, Shield } from 'lucide-react-native';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: 1,
    icon: Video,
    title: 'Record. Share. Watch.',
    subtitle: 'The only platform where everything is recorded live — no uploads, just authentic moments captured in real-time.',
    color: Colors.primary,
  },
  {
    id: 2,
    icon: MapPin,
    title: 'Location-Tagged Reels',
    subtitle: 'Every recording auto-captures your location. Show the world where your story unfolds.',
    color: Colors.accent,
  },
  {
    id: 3,
    icon: Zap,
    title: 'Free 90-Second Reels',
    subtitle: 'Record reels up to 90 seconds for free. After that, it costs ₹1 per minute from your wallet balance.',
    color: Colors.success,
  },
  {
    id: 4,
    icon: Shield,
    title: '100% Recorded Content',
    subtitle: 'No uploads, no fake content. Everything you see was recorded right here on the app.',
    color: '#7C3AED',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  const goNext = () => {
    if (activeIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      router.push('/(auth)/login');
    }
  };

  const handleSkip = () => {
    router.push('/(auth)/login');
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const Icon = item.icon;
          return (
            <View style={styles.slide}>
              <View style={[styles.iconCircle, { backgroundColor: `${item.color}20`, borderColor: `${item.color}40` }]}>
                <Icon size={56} color={item.color} strokeWidth={2} />
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.subtitle}>{item.subtitle}</Text>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === activeIndex ? styles.dotActive : null]}
            />
          ))}
        </View>

        <View style={styles.buttonRow}>
          <Pressable onPress={handleSkip} style={styles.skipButton}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
          <Pressable
            onPress={goNext}
            style={({ pressed }) => [styles.mainButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.mainButtonText}>
              {activeIndex === slides.length - 1 ? 'Get Started' : 'Next'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  slide: {
    width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    borderWidth: 2,
  },
  title: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxxl,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.md,
    lineHeight: 42,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  footer: {
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.surfaceLighter,
    marginHorizontal: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skipButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  skipText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.md,
    color: Colors.textMuted,
  },
  mainButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    minWidth: 140,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  mainButtonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
});
