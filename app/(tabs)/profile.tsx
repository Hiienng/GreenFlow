import { BorderRadius, ChatPreferences, Colors, FontSize, GenderOptions, Spacing } from '@/src/constants';
import { useAuthStore } from '@/src/stores/authStore';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import React from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function ProfileScreen() {
  const { profile, vehicles, signOut } = useAuthStore();

  const handleSignOut = () => {
    Alert.alert(
      'Dang xuat',
      'Ban co chac chan muon dang xuat?',
      [
        { text: 'Huy', style: 'cancel' },
        { text: 'Dang xuat', style: 'destructive', onPress: signOut },
      ]
    );
  };

  const genderLabel = GenderOptions.find(g => g.value === profile?.gender)?.label || '';
  const chatPrefLabel = ChatPreferences.find(c => c.value === profile?.chat_preference)?.label || '';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile header */}
      <View style={styles.header}>
        <View style={styles.avatarLarge}>
          {profile?.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={styles.avatarImage} />
          ) : (
            <FontAwesome name="user" size={36} color={Colors.white} />
          )}
        </View>
        <Text style={styles.name}>{profile?.full_name || 'Nguoi dung'}</Text>
        {profile?.company_name && (
          <Text style={styles.company}>{profile.company_name}</Text>
        )}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{profile?.total_rides || 0}</Text>
            <Text style={styles.statLabel}>Chuyến đi</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{vehicles.length}</Text>
            <Text style={styles.statLabel}>Phương tiện</Text>
          </View>
        </View>
      </View>

      {/* Info section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thong tin ca nhan</Text>

        <InfoRow icon="venus-mars" label="Gioi tinh" value={genderLabel} />
        {profile?.home_area && (
          <InfoRow icon="map-marker" label="Khu vuc" value={profile.home_area} />
        )}
        <InfoRow icon="comments" label="Phong cach" value={chatPrefLabel} />
        <InfoRow
          icon="fire"
          label="Hut thuoc"
          value={profile?.smoking ? 'Co' : 'Khong'}
        />
      </View>

      {/* Vehicles */}
      {vehicles.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phương tiện</Text>
          {vehicles.map((v) => (
            <View key={v.id} style={styles.vehicleCard}>
              <FontAwesome
                name={v.type === 'motorcycle' ? 'motorcycle' : 'car'}
                size={20}
                color={Colors.primary}
              />
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleName}>{v.brand}</Text>
                <Text style={styles.vehicleDetail}>
                  {v.type === 'motorcycle' ? 'Xe may' : 'O to'} · {v.max_seats} ghe
                  {v.year_bought ? ` · ${v.year_bought}` : ''}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Privacy */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Chia se thong tin</Text>
        <InfoRow
          icon="building"
          label="Cong ty"
          value={profile?.share_company ? 'Hien thi' : 'An'}
        />
        <InfoRow
          icon="birthday-cake"
          label="Tuoi"
          value={profile?.share_age ? 'Hien thi' : 'An'}
        />
        <InfoRow
          icon="phone"
          label="So dien thoai"
          value={profile?.share_phone ? 'Hien thi' : 'An'}
        />
      </View>

      {/* Sign out */}
      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <FontAwesome name="sign-out" size={18} color={Colors.error} />
        <Text style={styles.signOutText}>Dang xuat</Text>
      </TouchableOpacity>

      <Text style={styles.version}>GreenFlow v1.0.0</Text>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <FontAwesome name={icon as any} size={16} color={Colors.textLight} style={styles.infoIcon} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: Spacing.xxl,
  },
  header: {
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '50',
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  name: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  company: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    gap: Spacing.lg,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.primary,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: Colors.border,
  },
  section: {
    backgroundColor: Colors.white,
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '30',
  },
  infoIcon: {
    width: 24,
  },
  infoLabel: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
  },
  infoValue: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.text,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '30',
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: Colors.text,
  },
  vehicleDetail: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    marginHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.error + '30',
  },
  signOutText: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: Colors.error,
  },
  version: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: Colors.textLight,
    marginTop: Spacing.lg,
  },
});
