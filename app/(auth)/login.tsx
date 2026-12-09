import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, ChevronLeft, Check } from 'lucide-react-native';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';

export default function LoginScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (phone.length < 10) {
      Alert.alert('Invalid number', 'Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push({
        pathname: '/(auth)/otp',
        params: { phone },
      });
    }, 600);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <ChevronLeft size={24} color={Colors.text} />
      </Pressable>

      <View style={styles.content}>
        <Text style={styles.title}>Enter your number</Text>
        <Text style={styles.subtitle}>
          We'll send you a one-time code to verify your phone number.
        </Text>

        <View style={styles.inputContainer}>
          <View style={styles.countryWrap}>
            <View style={styles.flagMini}>
              <View style={styles.flagMiniTop} />
              <View style={styles.flagMiniMiddle} />
              <View style={styles.flagMiniBottom} />
            </View>
            <Text style={styles.prefix}>+91</Text>
          </View>
          <View style={styles.divider} />
          <TextInput
            style={styles.input}
            placeholder="98765 43210"
            placeholderTextColor={Colors.textMuted}
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={(text) => setPhone(text.replace(/[^0-9]/g, ''))}
            autoFocus
          />
          {phone.length === 10 && (
            <View style={styles.checkIcon}>
              <Check size={16} color={Colors.success} strokeWidth={3} />
            </View>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, loading && styles.buttonDisabled]}
          onPress={handleSendOtp}
          disabled={loading || phone.length < 10}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Sending...' : 'Send Code'}
          </Text>
          {!loading && <ArrowRight size={20} color={Colors.text} strokeWidth={2} />}
        </Pressable>

        <View style={styles.demoHint}>
          <Text style={styles.demoHintText}>
            Demo mode: Enter any 10-digit number to continue
          </Text>
        </View>

        <Text style={styles.terms}>
          By continuing, you agree to Reelbox's Terms of Service and Privacy Policy.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: Spacing.lg,
    zIndex: 10,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  title: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxl,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  countryWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  flagMini: {
    width: 22,
    height: 15,
    borderRadius: 2,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  flagMiniTop: {
    height: 5,
    backgroundColor: '#FF9933',
  },
  flagMiniMiddle: {
    height: 5,
    backgroundColor: '#FFFFFF',
  },
  flagMiniBottom: {
    height: 5,
    backgroundColor: '#138808',
  },
  prefix: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.surfaceLighter,
    marginHorizontal: Spacing.md,
  },
  input: {
    flex: 1,
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  checkIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  demoHint: {
    backgroundColor: `${Colors.accent}15`,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.md,
  },
  demoHintText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.xs,
    color: Colors.accent,
    textAlign: 'center',
  },
  terms: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xl,
    lineHeight: 18,
    paddingHorizontal: Spacing.lg,
  },
});
