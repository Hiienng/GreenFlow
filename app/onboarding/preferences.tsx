import { Button } from '@/src/components/ui/Button';
import { BorderRadius, ChatPreferences, Colors, FontSize, Spacing } from '@/src/constants';
import { useAuthStore } from '@/src/stores/authStore';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function PreferencesScreen() {
  const { profile, updateProfile } = useAuthStore();
  const [chatPref, setChatPref] = useState(profile?.chat_preference || 'no_preference');
  const [smoking, setSmoking] = useState(profile?.smoking || false);
  const [role, setRole] = useState<'driver' | 'rider' | 'both'>(profile?.role || 'both');
  const [shareCompany, setShareCompany] = useState(profile?.share_company ?? false);
  const [shareAge, setShareAge] = useState(profile?.share_age ?? false);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    setLoading(true);
    await updateProfile({
      chat_preference: chatPref as 'quiet' | 'chatty' | 'no_preference',
      smoking,
      role: role as 'driver' | 'rider' | 'both',
      share_company: shareCompany,
      share_age: shareAge,
    });
    setLoading(false);

    if (role === 'driver' || role === 'both') {
      router.push('/onboarding/vehicle');
    } else {
      router.replace('/(tabs)/home');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.step}>Bước 2/3</Text>
      <Text style={styles.title}>Nhu cầu và Sở thích</Text>
      <Text style={styles.subtitle}>
        Giúp GreenFlow lựa chọn người đồng hành phù hợp với bạn nhất
      </Text>

      {/* Role selection */}
      <Text style={styles.sectionTitle}>Bạn tìm kiếm điều gì ở GreenFlow?</Text>
      <View style={styles.roleOptions}>
        {([
          { value: 'rider' as const, label: 'Tìm chuyến đi', icon: 'user' as const, desc: 'Tìm xe trống' },
          { value: 'driver' as const, label: 'Chia sẻ ghế', icon: 'car' as const, desc: 'Chia sẻ ghế trống trên xe của bạn' },
          { value: 'both' as const, label: 'Cả hai', icon: 'exchange' as const, desc: 'Linh hoạt hai vai trò' },
        ]).map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.roleCard, role === opt.value && styles.roleCardActive]}
            onPress={() => setRole(opt.value)}
          >
            <FontAwesome
              name={opt.icon}
              size={20}
              color={role === opt.value ? Colors.primary : Colors.textLight}
            />
            <Text style={[styles.roleLabel, role === opt.value && styles.roleLabelActive]}>
              {opt.label}
            </Text>
            <Text style={styles.roleDesc}>{opt.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Comfort preferences */}
      <Text style={styles.sectionTitle}>Phong cách di chuyển</Text>
      <View style={styles.optionRow}>
        {ChatPreferences.map((pref) => (
          <TouchableOpacity
            key={pref.value}
            style={[
              styles.prefChip,
              chatPref === pref.value && styles.prefChipActive,
            ]}
            onPress={() => setChatPref(pref.value)}
          >
            <Text
              style={[
                styles.prefText,
                chatPref === pref.value && styles.prefTextActive,
              ]}
            >
              {pref.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Smoking */}
      <View style={styles.switchRow}>
        <View>
          <Text style={styles.switchLabel}>Hút thuốcc</Text>
          <Text style={styles.switchDesc}>Bạn có hút thuốc khi đi xe không?</Text>
        </View>
        <Switch
          value={smoking}
          onValueChange={setSmoking}
          trackColor={{ false: Colors.border, true: Colors.primaryLight }}
          thumbColor={smoking ? Colors.primary : Colors.white}
        />
      </View>

      {/* Privacy */}
      <Text style={styles.sectionTitle}>Quyền riêng tư</Text>
      <Text style={styles.sectionSubtitle}>
        Chọn thông tin bạn muốn chia sẻ với người đồng hành
      </Text>

      <View style={styles.switchRow}>
        <View>
          <Text style={styles.switchLabel}>Công ty</Text>
          <Text style={styles.switchDesc}>Hiển thị nơi làm việc</Text>
        </View>
        <Switch
          value={shareCompany}
          onValueChange={setShareCompany}
          trackColor={{ false: Colors.border, true: Colors.primaryLight }}
          thumbColor={shareCompany ? Colors.primary : Colors.white}
        />
      </View>

      <View style={styles.switchRow}>
        <View>
          <Text style={styles.switchLabel}>Tuổi</Text>
          <Text style={styles.switchDesc}>Hiển thị độ tuổi của bạn</Text>
        </View>
        <Switch
          value={shareAge}
          onValueChange={setShareAge}
          trackColor={{ false: Colors.border, true: Colors.primaryLight }}
          thumbColor={shareAge ? Colors.primary : Colors.white}
        />
      </View>

      <Button
        title="Tiep tuc"
        onPress={handleContinue}
        loading={loading}
        size="lg"
        style={styles.button}
      />

      {role === 'rider' && (
        <Button
          title="Bo qua, vao trang chinh"
          onPress={() => router.replace('/(tabs)/home')}
          variant="ghost"
          size="sm"
          style={styles.skipButton}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.xxl,
  },
  step: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  sectionSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  roleOptions: {
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    gap: Spacing.md,
  },
  roleCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '08',
  },
  roleLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  roleLabelActive: {
    color: Colors.primary,
  },
  roleDesc: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
  },
  optionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  prefChip: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  prefChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  prefText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  prefTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '50',
  },
  switchLabel: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: Colors.text,
  },
  switchDesc: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
    marginTop: 2,
  },
  button: {
    marginTop: Spacing.xl,
  },
  skipButton: {
    marginTop: Spacing.md,
    alignSelf: 'center',
  },
});
