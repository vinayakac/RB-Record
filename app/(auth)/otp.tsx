import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Shield, ChevronLeft, Check } from 'lucide-react-native';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';
import { supabase } from '@/lib/supabase';

const OTP_LENGTH = 4;
const DUMMY_OTP = '1234';

export default function OtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [agreed, setAgreed] = useState(true);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleVerify = async () => {
    if (code.length !== OTP_LENGTH) {
      Alert.alert('Invalid code', `Please enter the ${OTP_LENGTH}-digit code.`);
      return;
    }

    if (!agreed) {
      Alert.alert('Accept terms', 'Please accept the Privacy Policy to continue.');
      return;
    }

    setLoading(true);
    try {
      const email = `${params.phone}@reelbox.app`;
      const password = `reelbox_${params.phone}`;

      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { phone: params.phone } },
      });

      if (!signUpData.session && signUpError) {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }

      router.replace('/(tabs)');
    } catch (err: any) {
      Alert.alert('Verification failed', err.message || 'Could not sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setResendTimer(30);
    Alert.alert('Code sent!', `A new OTP has been sent to +91 ${params.phone}. Use ${DUMMY_OTP} for demo.`);
  };

  const handleCodeChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH);
    setCode(cleaned);
    if (cleaned.length === OTP_LENGTH && agreed) {
      setTimeout(() => handleVerify(), 200);
    }
  };

  const handleAutoFill = () => {
    setCode(DUMMY_OTP);
    if (agreed) {
      setTimeout(() => handleVerify(), 300);
    } else {
      Alert.alert('Accept terms', 'Please accept the Privacy Policy to continue.');
    }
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
        <View style={styles.headerIcon}>
          <Shield size={32} color={Colors.primary} strokeWidth={2} />
        </View>

        <Text style={styles.title}>Verify your number</Text>
        <Text style={styles.subtitle}>
          Enter the {OTP_LENGTH}-digit code sent to +91 {params.phone}
        </Text>

        <Pressable style={styles.codeDisplay} onPress={() => inputRef.current?.focus()}>
          {Array.from({ length: OTP_LENGTH }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.codeBox,
                code.length === i && styles.codeBoxActive,
                code.length > i && styles.codeBoxFilled,
              ]}
            >
              <Text style={styles.codeText}>
                {code[i] || (code.length === i ? '|' : '')}
              </Text>
            </View>
          ))}
        </Pressable>

        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          keyboardType="number-pad"
          maxLength={OTP_LENGTH}
          value={code}
          onChangeText={handleCodeChange}
          autoFocus
        />

        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, loading && styles.buttonDisabled, !agreed && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={loading || !agreed}
        >
          {loading ? (
            <ActivityIndicator color={Colors.text} />
          ) : (
            <Text style={styles.buttonText}>Verify & Continue</Text>
          )}
        </Pressable>

        <Pressable style={styles.demoOtpButton} onPress={handleAutoFill}>
          <Text style={styles.demoOtpLabel}>Demo OTP: </Text>
          <Text style={styles.demoOtpCode}>{DUMMY_OTP}</Text>
          <Text style={styles.demoOtpHint}> (tap to autofill)</Text>
        </Pressable>

        <Pressable style={styles.checkboxRow} onPress={() => setAgreed(!agreed)}>
          <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
            {agreed && <Check size={14} color={Colors.text} strokeWidth={3} />}
          </View>
          <Text style={styles.checkboxText}>
            I agree to the{' '}
            <Text style={styles.checkboxLink} onPress={() => router.push({ pathname: '/legal', params: { type: 'terms' } })}>Terms of Service</Text>
            {' '}and{' '}
            <Text style={styles.checkboxLink} onPress={() => router.push({ pathname: '/legal', params: { type: 'privacy' } })}>Privacy Policy</Text>
          </Text>
        </Pressable>

        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          {resendTimer > 0 ? (
            <Text style={styles.timerText}>Resend in {resendTimer}s</Text>
          ) : (
            <Pressable onPress={handleResend}>
              <Text style={styles.resendLink}>Resend</Text>
            </Pressable>
          )}
        </View>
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
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${Colors.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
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
  codeDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  codeBox: {
    width: 60,
    height: 68,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  codeBoxActive: {
    borderColor: Colors.primary,
  },
  codeBoxFilled: {
    backgroundColor: `${Colors.primary}15`,
    borderColor: Colors.primary,
  },
  codeText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xxl,
    color: Colors.text,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  demoOtpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${Colors.accent}15`,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.md,
  },
  demoOtpLabel: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  demoOtpCode: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.accent,
    letterSpacing: 2,
  },
  demoOtpHint: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.surfaceLighter,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxText: {
    flex: 1,
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  checkboxLink: {
    fontFamily: FontFamilies.bold,
    color: Colors.primary,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.xl,
  },
  resendText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  timerText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  resendLink: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.primary,
  },
});
