import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { useAuthStore } from '@/src/stores/authStore';
import { supabase } from '@/src/lib/supabase';
import { Ride, Profile } from '@/src/types/database';
import { formatVND, formatTime, formatDate } from '@/src/utils/format';
import { Colors, Spacing, FontSize, BorderRadius } from '@/src/constants';

type RideWithDriver = Ride & { driver: Profile };

export default function RideDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const [ride, setRide] = useState<RideWithDriver | null>(null);
  const [pickupAddress, setPickupAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchRide();
  }, [id]);

  const fetchRide = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('rides')
      .select('*, driver:profiles!rides_driver_id_fkey(*)')
      .eq('id', id)
      .single();

    if (data) {
      setRide(data as unknown as RideWithDriver);
    }
    setLoading(false);
  };

  const handleBooking = async () => {
    if (!ride || !user) return;

    if (ride.driver_id === user.id) {
      Alert.alert('', 'Ban khong the dat chuyen cua chinh minh');
      return;
    }

    setBookingLoading(true);

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        ride_id: ride.id,
        rider_id: user.id,
        pickup_address: pickupAddress || ride.origin_address,
        amount: ride.price_per_seat,
      })
      .select()
      .single();

    if (error) {
      Alert.alert('Loi', error.message);
    } else if (data) {
      // Create conversation
      const { data: conv } = await supabase
        .from('conversations')
        .insert({ booking_id: data.id })
        .select()
        .single();

      if (conv) {
        // Add both members
        await supabase.from('conversation_members').insert([
          { conversation_id: conv.id, user_id: user.id },
          { conversation_id: conv.id, user_id: ride.driver_id },
        ]);

        // System message
        await supabase.from('messages').insert({
          conversation_id: conv.id,
          sender_id: user.id,
          content: 'Yeu cau dat chuyen da duoc gui. Vui long doi tai xe xac nhan.',
          type: 'system',
        });
      }

      Alert.alert('Thanh cong', 'Da gui yeu cau dat chuyen!', [
        { text: 'Xem dat chuyen', onPress: () => router.push(`/booking/${data.id}`) },
      ]);
    }

    setBookingLoading(false);
  };

  if (loading || !ride) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Dang tai...</Text>
      </View>
    );
  }

  const driver = ride.driver as any;
  const isOwnRide = user?.id === ride.driver_id;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Driver info */}
      <View style={styles.driverCard}>
        <View style={styles.avatar}>
          <FontAwesome name="user" size={24} color={Colors.white} />
        </View>
        <View style={styles.driverDetails}>
          <Text style={styles.driverName}>{driver?.full_name}</Text>
          {driver?.company_name && <Text style={styles.driverCompany}>{driver.company_name}</Text>}
          <View style={styles.prefTags}>
            {driver?.chat_preference !== 'no_preference' && (
              <View style={styles.prefTag}>
                <Text style={styles.prefTagText}>
                  {driver.chat_preference === 'quiet' ? 'Yen tinh' : 'Thich noi chuyen'}
                </Text>
              </View>
            )}
            {!driver?.smoking && (
              <View style={styles.prefTag}>
                <Text style={styles.prefTagText}>Khong hut thuoc</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Route */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hanh trinh</Text>
        <View style={styles.routeInfo}>
          <View style={styles.routePoint}>
            <View style={[styles.dot, { backgroundColor: Colors.primary }]} />
            <Text style={styles.address}>{ride.origin_address}</Text>
          </View>
          <View style={styles.routeLine} />
          <View style={styles.routePoint}>
            <View style={[styles.dot, { backgroundColor: Colors.error }]} />
            <Text style={styles.address}>{ride.destination_address}</Text>
          </View>
        </View>
      </View>

      {/* Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thong tin chuyen di</Text>
        <DetailRow icon="calendar" label="Ngay" value={formatDate(ride.ride_date)} />
        <DetailRow icon="clock-o" label="Gio xuat phat" value={formatTime(ride.departure_time)} />
        <DetailRow icon="user" label="Ghe trong" value={`${ride.available_seats} ghe`} />
        <DetailRow icon="money" label="Gia moi ghe" value={formatVND(ride.price_per_seat)} />
        {ride.is_one_off && <DetailRow icon="tag" label="Loai" value="Chuyen 1 lan" />}
      </View>

      {/* Booking section (for riders) */}
      {!isOwnRide && ride.status === 'open' && ride.available_seats > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dat chuyen</Text>
          <Input
            label="Diem don (tuy chon)"
            placeholder="De trong neu don tai diem xuat phat"
            value={pickupAddress}
            onChangeText={setPickupAddress}
          />
          <Button
            title={`Dat chuyen - ${formatVND(ride.price_per_seat)}`}
            onPress={handleBooking}
            loading={bookingLoading}
            size="lg"
          />
        </View>
      )}

      {ride.status !== 'open' && (
        <View style={styles.closedBanner}>
          <Text style={styles.closedText}>Chuyen di nay da dong</Text>
        </View>
      )}
    </ScrollView>
  );
}

function DetailRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <FontAwesome name={icon as any} size={15} color={Colors.textLight} style={{ width: 20 }} />
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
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
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    color: Colors.textSecondary,
  },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  driverCompany: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  prefTags: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  prefTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.accent + '30',
  },
  prefTagText: {
    fontSize: FontSize.xs,
    color: Colors.primaryDark,
  },
  section: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  routeInfo: {},
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  routeLine: {
    width: 1,
    height: 20,
    backgroundColor: Colors.border,
    marginLeft: 4.5,
    marginVertical: 4,
  },
  address: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '30',
    gap: Spacing.sm,
  },
  detailLabel: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
  },
  closedBanner: {
    margin: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.textLight + '20',
    alignItems: 'center',
  },
  closedText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
});
