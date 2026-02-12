import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { useAuth } from '@/src/hooks/useAuth';
import { Colors, Spacing, FontSize, BorderRadius } from '@/src/constants';

export default function LoginScreen() {
  const [mode, setMode] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const { loading, signInWithPhone, signInWithEmail } = useAuth();

  const handleContinue = async () => {
    if (mode === 'phone') {
      // Prepend Vietnam country code if not present
      const fullPhone = phone.startsWith('+84') ? phone : `+84${phone.replace(/^0/, '')}`;
      const success = await signInWithPhone(fullPhone);
      if (success) {
        router.push({ pathname: '/(auth)/verify-otp', params: { contact: fullPhone, mode: 'phone' } });
      }
    } else {
      const success = await signInWithEmail(email);
      if (success) {
        router.push({ pathname: '/(auth)/verify-otp', params: { contact: email, mode: 'email' } });
      }
    }
  };

  const isValid = mode === 'phone' ? phone.length >= 9 : email.includes('@');

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>GreenFlow</Text>
          </View>
          <Text style={styles.tagline}>
            Chia se hanh trinh, ket noi cong dong
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>Dang nhap / Dang ky</Text>
          <Text style={styles.subtitle}>
            Nhap {mode === 'phone' ? 'so dien thoai' : 'email'} de tiep tuc
          </Text>

          {mode === 'phone' ? (
            <Input
              label="So dien thoai"
              placeholder="0912 345 678"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
            />
          ) : (
            <Input
              label="Email"
              placeholder="ten@congty.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          )}

          <Button
            title="Tiep tuc"
            onPress={handleContinue}
            loading={loading}
            disabled={!isValid}
            size="lg"
          />

          <Button
            title={mode === 'phone' ? 'Dung email thay the' : 'Dung so dien thoai'}
            onPress={() => setMode(mode === 'phone' ? 'email' : 'phone')}
            variant="ghost"
            size="sm"
            style={styles.switchMode}
          />
        </View>

        <Text style={styles.terms}>
          Khi tiep tuc, ban dong y voi Dieu khoan su dung va Chinh sach bao mat cua GreenFlow.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: 80,
    paddingBottom: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logoText: {
    fontSize: FontSize.sm,
    fontWeight: '800',
    color: Colors.white,
  },
  tagline: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  form: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  switchMode: {
    marginTop: Spacing.md,
    alignSelf: 'center',
  },
  terms: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 18,
  },
});
