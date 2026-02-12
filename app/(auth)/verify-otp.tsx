import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from '@/src/hooks/useAuth';
import { useAuthStore } from '@/src/stores/authStore';
import { Colors, Spacing, FontSize, BorderRadius } from '@/src/constants';

const OTP_LENGTH = 6;

export default function VerifyOtpScreen() {
  const { contact, mode } = useLocalSearchParams<{ contact: string; mode: string }>();
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(60);
  const inputRef = useRef<TextInput>(null);
  const { loading, verifyOtp, verifyEmailOtp, signInWithPhone, signInWithEmail } = useAuth();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (otp.length !== OTP_LENGTH) return;

    let success = false;
    if (mode === 'phone') {
      success = await verifyOtp(contact!, otp);
    } else {
      success = await verifyEmailOtp(contact!, otp);
    }

    if (success) {
      const { isOnboarded } = useAuthStore.getState();
      if (isOnboarded) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/onboarding/profile-setup');
      }
    }
  };

  const handleResend = async () => {
    if (mode === 'phone') {
      await signInWithPhone(contact!);
    } else {
      await signInWithEmail(contact!);
    }
    setCountdown(60);
    setOtp('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Xac minh</Text>
        <Text style={styles.subtitle}>
          Nhap ma {OTP_LENGTH} so da gui den{'\n'}
          <Text style={styles.contact}>{contact}</Text>
        </Text>

        <View style={styles.otpContainer}>
          <TextInput
            ref={inputRef}
            style={styles.hiddenInput}
            value={otp}
            onChangeText={(text) => {
              if (text.length <= OTP_LENGTH) setOtp(text);
            }}
            keyboardType="number-pad"
            autoComplete="one-time-code"
          />
          <View style={styles.otpBoxes}>
            {Array.from({ length: OTP_LENGTH }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.otpBox,
                  otp.length === i && styles.otpBoxActive,
                  otp.length > i && styles.otpBoxFilled,
                ]}
              >
                <Text style={styles.otpDigit}>{otp[i] || ''}</Text>
              </View>
            ))}
          </View>
        </View>

        <Button
          title="Xac nhan"
          onPress={handleVerify}
          loading={loading}
          disabled={otp.length !== OTP_LENGTH}
          size="lg"
        />

        <View style={styles.resendContainer}>
          {countdown > 0 ? (
            <Text style={styles.countdown}>
              Gui lai ma sau {countdown}s
            </Text>
          ) : (
            <Button
              title="Gui lai ma"
              onPress={handleResend}
              variant="ghost"
              size="sm"
            />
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
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: 100,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  contact: {
    fontWeight: '600',
    color: Colors.primary,
  },
  otpContainer: {
    marginBottom: Spacing.xl,
    position: 'relative',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: 60,
  },
  otpBoxes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  otpBox: {
    flex: 1,
    height: 56,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  otpBoxActive: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  otpBoxFilled: {
    borderColor: Colors.primaryLight,
    backgroundColor: Colors.accent + '20',
  },
  otpDigit: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.text,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  countdown: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
  },
});
