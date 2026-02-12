import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuthStore } from '@/src/stores/authStore';
import { supabase } from '@/src/lib/supabase';
import { Booking, Ride } from '@/src/types/database';
import { formatVND, formatTime, formatDate } from '@/src/utils/format';
import { Colors, Spacing, FontSize, BorderRadius } from '@/src/constants';

type BookingWithRide = Booking & { ride: Ride };

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: 'Cho xac nhan', color: Colors.warning },
  accepted: { label: 'Da chap nhan', color: Colors.success },
  adjusted: { label: 'De xuat dieu chinh', color: Colors.warning },
  adjustment_accepted: { label: 'Da dong y dieu chinh', color: Colors.success },
  adjustment_rejected: { label: 'Tu choi dieu chinh', color: Colors.error },
  rejected: { label: 'Da tu choi', color: Colors.error },
  cancelled: { label: 'Da huy', color: Colors.textLight },
  in_progress: { label: 'Dang di', color: Colors.primary },
  completed: { label: 'Hoan thanh', color: Colors.success },
};

export default function MyRidesScreen() {
  const { user } = useAuthStore();
  const [tab, setTab] = useState<'rider' | 'driver'>('rider');
  const [bookings, setBookings] = useState<BookingWithRide[]>([]);
  const [driverRides, setDriverRides] = useState<Ride[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRiderBookings = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('bookings')
      .select('*, ride:rides(*)')
      .eq('rider_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (data) setBookings(data as unknown as BookingWithRide[]);
  };

  const fetchDriverRides = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('rides')
      .select('*')
      .eq('driver_id', user.id)
      .order('ride_date', { ascending: false })
      .limit(20);

    if (data) setDriverRides(data);
  };

  useEffect(() => {
    if (tab === 'rider') fetchRiderBookings();
    else fetchDriverRides();
  }, [tab]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (tab === 'rider') await fetchRiderBookings();
    else await fetchDriverRides();
    setRefreshing(false);
  };

  const renderBooking = ({ item }: { item: BookingWithRide }) => {
    const status = statusLabels[item.status] || { label: item.status, color: Colors.textLight };
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/booking/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.statusBadge, { backgroundColor: status.color + '15' }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
          <Text style={styles.amount}>{formatVND(item.amount)}</Text>
        </View>

        <View style={styles.routeInfo}>
          <View style={styles.routePoint}>
            <View style={[styles.dot, { backgroundColor: Colors.primary }]} />
            <Text style={styles.address} numberOfLines={1}>{item.ride?.origin_address}</Text>
          </View>
          <View style={styles.routeLine} />
          <View style={styles.routePoint}>
            <View style={[styles.dot, { backgroundColor: Colors.error }]} />
            <Text style={styles.address} numberOfLines={1}>{item.ride?.destination_address}</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.footerText}>
            {item.ride ? `${formatDate(item.ride.ride_date)} · ${formatTime(item.ride.departure_time)}` : ''}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderDriverRide = ({ item }: { item: Ride }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/ride/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.statusBadge, { backgroundColor: statusLabels[item.status]?.color + '15' || Colors.background }]}>
          <Text style={[styles.statusText, { color: statusLabels[item.status]?.color || Colors.textLight }]}>
            {statusLabels[item.status]?.label || item.status}
          </Text>
        </View>
        <Text style={styles.amount}>{formatVND(item.price_per_seat)}/ghe</Text>
      </View>

      <View style={styles.routeInfo}>
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: Colors.primary }]} />
          <Text style={styles.address} numberOfLines={1}>{item.origin_address}</Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: Colors.error }]} />
          <Text style={styles.address} numberOfLines={1}>{item.destination_address}</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.footerText}>
          {formatDate(item.ride_date)} · {formatTime(item.departure_time)} · {item.available_seats} ghe trong
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Tab switcher */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, tab === 'rider' && styles.tabActive]}
          onPress={() => setTab('rider')}
        >
          <Text style={[styles.tabText, tab === 'rider' && styles.tabTextActive]}>
            Nguoi di
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'driver' && styles.tabActive]}
          onPress={() => setTab('driver')}
        >
          <Text style={[styles.tabText, tab === 'driver' && styles.tabTextActive]}>
            Tai xe
          </Text>
        </TouchableOpacity>
      </View>

      {tab === 'rider' ? (
        <FlatList
          data={bookings}
          renderItem={renderBooking}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <FontAwesome name="ticket" size={40} color={Colors.textLight} />
              <Text style={styles.emptyText}>Chua co dat chuyen nao</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={driverRides}
          renderItem={renderDriverRide}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <FontAwesome name="car" size={40} color={Colors.textLight} />
              <Text style={styles.emptyText}>Chua co chuyen di nao</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.white,
  },
  list: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  amount: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.primary,
  },
  routeInfo: {
    marginBottom: Spacing.sm,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  routeLine: {
    width: 1,
    height: 12,
    backgroundColor: Colors.border,
    marginLeft: 3.5,
  },
  address: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: Colors.border + '50',
    paddingTop: Spacing.sm,
  },
  footerText: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
});
