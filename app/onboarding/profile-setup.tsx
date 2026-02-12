import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { useAuthStore } from '@/src/stores/authStore';
import { supabase } from '@/src/lib/supabase';
import { Colors, Spacing, FontSize, BorderRadius, GenderOptions } from '@/src/constants';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function ProfileSetupScreen() {
  const { user, updateProfile } = useAuthStore();
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<string | null>(null);
  const [dob, setDob] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [homeArea, setHomeArea] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const uploadAvatar = async (): Promise<string | null> => {
    if (!avatarUri || !user) return null;

    const ext = avatarUri.split('.').pop();
    const fileName = `${user.id}/avatar.${ext}`;

    const response = await fetch(avatarUri);
    const blob = await response.blob();

    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, blob, { upsert: true });

    if (error) return null;

    const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleContinue = async () => {
    if (!fullName.trim() || !gender) return;

    setLoading(true);

    let avatarUrl: string | null = null;
    if (avatarUri) {
      avatarUrl = await uploadAvatar();
    }

    await updateProfile({
      full_name: fullName.trim(),
      gender: gender as 'male' | 'female' | 'other',
      date_of_birth: dob || null,
      company_name: companyName || null,
      home_area: homeArea || null,
      ...(avatarUrl && { avatar_url: avatarUrl }),
    });

    setLoading(false);
    router.push('/onboarding/preferences');
  };

  const isValid = fullName.trim().length >= 2 && gender;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.step}>Buoc 1/3</Text>
      <Text style={styles.title}>Thong tin ca nhan</Text>
      <Text style={styles.subtitle}>
        Giup cong dong GreenFlow biet them ve ban
      </Text>

      {/* Avatar */}
      <TouchableOpacity style={styles.avatarPicker} onPress={pickAvatar}>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <FontAwesome name="camera" size={24} color={Colors.textLight} />
            <Text style={styles.avatarText}>Them anh</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Name */}
      <Input
        label="Ho va ten *"
        placeholder="Nguyen Van A"
        value={fullName}
        onChangeText={setFullName}
        autoComplete="name"
      />

      {/* Gender */}
      <Text style={styles.label}>Gioi tinh *</Text>
      <View style={styles.optionRow}>
        {GenderOptions.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.optionChip,
              gender === opt.value && styles.optionChipActive,
            ]}
            onPress={() => setGender(opt.value)}
          >
            <Text
              style={[
                styles.optionText,
                gender === opt.value && styles.optionTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* DOB */}
      <Input
        label="Ngay sinh"
        placeholder="DD/MM/YYYY"
        value={dob}
        onChangeText={setDob}
        keyboardType="numeric"
      />

      {/* Company */}
      <Input
        label="Cong ty"
        placeholder="VD: FPT Software"
        value={companyName}
        onChangeText={setCompanyName}
      />

      {/* Home area */}
      <Input
        label="Khu vuc o"
        placeholder="VD: Quan 7, Thu Duc,..."
        value={homeArea}
        onChangeText={setHomeArea}
      />

      <Button
        title="Tiep tuc"
        onPress={handleContinue}
        loading={loading}
        disabled={!isValid}
        size="lg"
        style={styles.button}
      />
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
  avatarPicker: {
    alignSelf: 'center',
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
    marginTop: 4,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  optionChip: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  optionChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  optionText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  optionTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  button: {
    marginTop: Spacing.lg,
  },
});
