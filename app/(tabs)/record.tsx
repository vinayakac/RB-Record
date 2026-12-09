import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as Location from 'expo-location';
import {
  X,
  FlipHorizontal,
  Circle,
  Clock,
  MapPin,
  Music,
  Zap,
  Wallet,
} from 'lucide-react-native';
import { Colors, Spacing, FontSizes, BorderRadius, FontFamilies } from '@/lib/theme';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';

const FREE_LIMIT = 90;

type TierPrompt = {
  title: string;
  message: string;
  action: 'recharge';
};

function getTierPrompt(): TierPrompt {
  return {
    title: 'Recharge to continue recording',
    message: 'Your first 90 seconds are free. After that, recording costs ₹1 per minute, deducted from your wallet balance. Recharge to continue.',
    action: 'recharge',
  };
}

export default function RecordScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [location, setLocation] = useState<{ lat: number; lng: number; name: string } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'loading' | 'granted' | 'denied'>('loading');
  const maxDuration = FREE_LIMIT;
  const [walletBalance, setWalletBalance] = useState(0);
  const [showTierPrompt, setShowTierPrompt] = useState(false);
  const [showOverageWarn, setShowOverageWarn] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef(0);
  const cameraRef = useRef<CameraView>(null);
  const promptShownRef = useRef(false);

  const requestAllPermissions = async () => {
    if (!cameraPermission?.granted) await requestCameraPermission();
    if (!microphonePermission?.granted) await requestMicrophonePermission();
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === Location.PermissionStatus.GRANTED) {
      try {
        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocation({ lat: current.coords.latitude, lng: current.coords.longitude, name: `${current.coords.latitude.toFixed(4)}, ${current.coords.longitude.toFixed(4)}` });
        setLocationStatus('granted');
      } catch {
        setLocationStatus('denied');
      }
    } else {
      setLocationStatus('denied');
    }
  };

  useEffect(() => {
    requestAllPermissions().catch(() => setLocationStatus('denied'));
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data: wallet } = await supabase
          .from('user_wallets')
          .select('balance')
          .eq('user_id', user.id)
          .maybeSingle();
        if (wallet) {
          setWalletBalance(parseFloat((wallet as any).balance) || 0);
        }
      } catch {}
    })();
  }, [user]);

  const startRecording = async () => {
    if (!cameraRef.current) return;
    setRecording(true);
    setElapsed(0);
    elapsedRef.current = 0;
    setShowOverageWarn(false);
    promptShownRef.current = false;
    timerRef.current = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        elapsedRef.current = next;
        if (next === FREE_LIMIT + 1 && !promptShownRef.current) {
          promptShownRef.current = true;
          setShowTierPrompt(true);
        }
        if (next > maxDuration && next % 60 === 0) {
          setShowOverageWarn(true);
        }
        return next;
      });
    }, 1000);

    try {
      const video = await cameraRef.current.recordAsync({
        maxDuration: 3600,
      });
      if (video) {
        const finalElapsed = elapsedRef.current;
        const overageMinutes = Math.max(0, Math.ceil((finalElapsed - maxDuration) / 60));
        const overageCharge = overageMinutes;
        router.push({
          pathname: '/post-record',
          params: {
            videoUri: video.uri,
            duration: finalElapsed.toString(),
            lat: location?.lat.toString() || '',
            lng: location?.lng.toString() || '',
            locationName: location?.name || '',
            overageMinutes: overageMinutes.toString(),
            overageCharge: overageCharge.toString(),
          },
        });
      }
    } catch (err: any) {
      Alert.alert('Recording failed', err.message);
    }
  };

  const stopRecording = async () => {
    if (!cameraRef.current || !recording) return;
    setRecording(false);
    setShowOverageWarn(false);
    setShowTierPrompt(false);
    elapsedRef.current = elapsed;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    try {
      await cameraRef.current.stopRecording();
    } catch {
      // already stopped
    }
  };

  const toggleFacing = () => {
    setFacing((f) => (f === 'back' ? 'front' : 'back'));
  };

  if (!cameraPermission || !microphonePermission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!cameraPermission.granted || !microphonePermission.granted) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.permissionTitle}>Permissions required</Text>
        <Text style={styles.permissionText}>
          Camera and microphone access are required to record a reel. Location is optional and will be attached if you allow it.
        </Text>
        <Pressable style={styles.permissionButton} onPress={() => requestAllPermissions().catch(() => setLocationStatus('denied'))}>
          <Text style={styles.permissionButtonText}>Grant permissions</Text>
        </Pressable>
      </View>
    );
  }

  const remaining = maxDuration - elapsed;
  const isOverage = elapsed > maxDuration;
  const overageMinutes = Math.max(0, Math.ceil((elapsed - maxDuration) / 60));
  const overageCharge = overageMinutes;
  const progress = Math.min(elapsed / maxDuration, 1);
  const tierPrompt = getTierPrompt();

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        mode="video"
        mute={false}
      />

      <View style={styles.overlay}>
        <View style={styles.topBar}>
          <Pressable style={styles.topButton} onPress={() => router.replace('/(tabs)')}>
            <X size={24} color={Colors.text} />
          </Pressable>

          <View style={styles.timerBadge}>
            <Clock size={14} color={isOverage ? Colors.warning : (recording ? Colors.error : Colors.text)} />
            <Text style={[styles.timerText, isOverage && styles.timerOverage, recording && !isOverage && styles.timerTextActive]}>
              {isOverage
                ? `+${Math.floor((elapsed - maxDuration) / 60)}:${((elapsed - maxDuration) % 60).toString().padStart(2, '0')}`
                : `${Math.floor(remaining / 60)}:${(remaining % 60).toString().padStart(2, '0')}`}
            </Text>
            {recording && <View style={styles.recordingDot} />}
          </View>

          <Pressable style={styles.topButton} onPress={toggleFacing}>
            <FlipHorizontal size={22} color={Colors.text} />
          </Pressable>
        </View>

        <View style={styles.planBadge}>
          <Wallet size={12} color={Colors.accent} />
          <Text style={styles.planBadgeText}>90s free · ₹1/min after</Text>
        </View>

        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${progress * 100}%` }, isOverage && styles.progressBarOverage]} />
        </View>

        {showOverageWarn && isOverage && (
          <View style={styles.overageBanner}>
            <View style={styles.overageBannerRow}>
              <Zap size={14} color={Colors.warning} />
              <Text style={styles.overageBannerText}>
                Overage: {overageMinutes} min = Rs.{overageCharge.toFixed(2)} deducted from wallet
              </Text>
            </View>
            {walletBalance < overageCharge && (
              <Text style={styles.overageLowBalance}>
                Low balance! Recharge to continue recording.
              </Text>
            )}
          </View>
        )}

        <View style={styles.sideTools}>
          <View style={styles.sideTool}>
            <MapPin size={20} color={Colors.text} />
            <Text style={styles.sideToolText} numberOfLines={1}>
              {location?.name || 'Locating...'}
            </Text>
          </View>
          <Pressable style={styles.sideTool}>
            <Music size={20} color={Colors.text} />
            <Text style={styles.sideToolText}>Sound</Text>
          </Pressable>
          <Pressable style={styles.sideTool} onPress={() => router.push('/(tabs)/wallet')}>
            <Zap size={20} color={Colors.accent} />
            <Text style={[styles.sideToolText, { color: Colors.accent }]}>₹{walletBalance.toFixed(0)}</Text>
          </Pressable>
        </View>

        <View style={styles.bottomBar}>
          <View style={styles.bottomInfo}>
            <Text style={styles.bottomLimitText}>
                Free for 90 seconds
            </Text>
            <Text style={styles.overageRateText}>₹1 per minute after 90 seconds</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.recordButton,
              pressed && styles.recordButtonPressed,
              recording && styles.recordButtonActive,
            ]}
            onPress={recording ? stopRecording : startRecording}
          >
            {recording ? (
              <View style={styles.stopIcon} />
            ) : (
              <Circle size={70} color={Colors.text} fill={Colors.primary} strokeWidth={4} />
            )}
          </Pressable>

          <View style={styles.bottomSpacer} />
        </View>
      </View>

      <Modal
        visible={showTierPrompt}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTierPrompt(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWrap}>
              <Wallet size={28} color={Colors.accent} />
            </View>
            <Text style={styles.modalTitle}>{tierPrompt?.title}</Text>
            <Text style={styles.modalMessage}>{tierPrompt?.message}</Text>

            {tierPrompt?.action === 'recharge' && (
              <View style={styles.balanceRow}>
                <Text style={styles.balanceLabel}>Wallet balance</Text>
                <Text style={styles.balanceValue}>Rs.{walletBalance.toFixed(2)}</Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalSecondary}
                onPress={() => {
                  setShowTierPrompt(false);
                  stopRecording();
                }}
              >
                <Text style={styles.modalSecondaryText}>Stop & save</Text>
              </Pressable>
              <Pressable
                style={styles.modalPrimary}
                onPress={() => {
                  setShowTierPrompt(false);
                  stopRecording();
                  router.push('/(tabs)/wallet');
                }}
              >
                <Text style={styles.modalPrimaryText}>
                  Recharge wallet
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  camera: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  permissionTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xl,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  permissionText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  permissionButtonText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 55,
    paddingHorizontal: Spacing.md,
  },
  topButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.overlay,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  timerText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.text,
  },
  timerTextActive: {
    color: Colors.error,
  },
  timerOverage: {
    color: Colors.warning,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  planBadge: {
    position: 'absolute',
    top: 105,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${Colors.accent}30`,
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  planBadgeText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xs,
    color: Colors.accent,
  },
  progressContainer: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.md,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  progressBarOverage: {
    backgroundColor: Colors.warning,
  },
  overageBanner: {
    position: 'absolute',
    top: 130,
    left: Spacing.md,
    right: Spacing.md,
    backgroundColor: `${Colors.warning}20`,
    borderWidth: 1,
    borderColor: `${Colors.warning}60`,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  overageBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  overageBannerText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.xs,
    color: Colors.warning,
    flex: 1,
  },
  overageLowBalance: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xs,
    color: Colors.error,
    marginTop: 4,
  },
  sideTools: {
    position: 'absolute',
    right: Spacing.md,
    bottom: 140,
    gap: Spacing.lg,
  },
  sideTool: {
    alignItems: 'center',
    gap: 4,
    width: 60,
  },
  sideToolText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.text,
    textAlign: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 30,
    paddingHorizontal: Spacing.lg,
  },
  bottomInfo: {
    flex: 1,
  },
  bottomLimitText: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
  overageRateText: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  upgradeText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.xs,
    color: Colors.accent,
    marginTop: 2,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.text,
  },
  recordButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
  recordButtonActive: {
    borderColor: Colors.error,
  },
  stopIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: Colors.error,
  },
  bottomSpacer: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    width: '100%',
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: `${Colors.accent}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.lg,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  modalMessage: {
    fontFamily: FontFamilies.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  balanceLabel: {
    fontFamily: FontFamilies.medium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  balanceValue: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.md,
    color: Colors.accent,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    width: '100%',
  },
  modalSecondary: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  modalSecondaryText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
  modalPrimary: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  modalPrimaryText: {
    fontFamily: FontFamilies.bold,
    fontSize: FontSizes.sm,
    color: Colors.text,
  },
});
