import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuthStore } from '@/src/stores/authStore';
import { supabase } from '@/src/lib/supabase';
import { Ride, Profile } from '@/src/types/database';
import { formatVND, formatTime, formatDate } from '@/src/utils/format';
import { Colors, Spacing, FontSize, BorderRadius } from '@/src/constants';

type RideWithDriver = Ride & { driver: Pick<Profile, 'full_name' | 'avatar_url' | 'company_name' | 'chat_preference' | 'smoking'> };

export default function HomeScreen() {
  const { profile } = useAuthStore();
  const [rides, setRides] = useState<RideWithDriver[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRides = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('rides')
      .select('*, driver:profiles!rides_driver_id_fkey(full_name, avatar_url, company_name, chat_preference, smoking)')
      .eq('status', 'open')
      .gte('ride_date', today)
      .order('departure_time', { ascending: true })
      .limit(20);

    if (data) {
      setRides(data as unknown as RideWithDriver[]);
    }
  };

  useEffect(() => {
    fetchRides();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRides();
    setRefreshing(false);
  };

  const renderRideCard = ({ item }: { item: RideWithDriver }) => (
    <TouchableOpacity
      style={styles.rideCard}
      onPress={() => router.push(`/ride/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.rideHeader}>
        <View style={styles.driverInfo}>
          <View style={styles.avatarSmall}>
            <FontAwesome name="user" size={14} color={Colors.white} />
          </View>
          <View>
            <Text style={styles.driverName}>{(item.driver as any)?.full_name || 'Tai xe'}</Text>
            {(item.driver as any)?.company_name && (
              <Text style={styles.driverCompany}>{(item.driver as any).company_name}</Text>
            )}
          </View>
        </View>
        <View style={styles.priceTag}>
          <Text style={styles.price}>{formatVND(item.price_per_seat)}</Text>
          <Text style={styles.perSeat}>/ghe</Text>
        </View>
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

      <View style={styles.rideFooter}>
        <View style={styles.tag}>
          <FontAwesome name="clock-o" size={12} color={Colors.textSecondary} />
          <Text style={styles.tagText}>{formatTime(item.departure_time)}</Text>
        </View>
        <View style={styles.tag}>
          <FontAwesome name="calendar" size={12} color={Colors.textSecondary} />
          <Text style={styles.tagText}>{formatDate(item.ride_date)}</Text>
        </View>
        <View style={styles.tag}>
          <FontAwesome name="user" size={12} color={Colors.textSecondary} />
          <Text style={styles.tagText}>{item.available_seats} ghe</Text>
        </View>
        {item.is_one_off && (
          <View style={[styles.tag, styles.oneOffTag]}>
            <Text style={[styles.tagText, { color: Colors.warning }]}>1 lan</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Quick actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => router.push('/ride/search')}
        >
          <FontAwesome name="search" size={20} color={Colors.primary} />
          <Text style={styles.actionLabel}>Tim chuyen</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionCard, styles.actionCardPrimary]}
          onPress={() => router.push('/ride/create')}
        >
          <FontAwesome name="plus" size={20} color={Colors.white} />
          <Text style={[styles.actionLabel, { color: Colors.white }]}>Tao chuyen</Text>
        </TouchableOpacity>
      </View>

      {/* Ride feed */}
      <Text style={styles.sectionTitle}>Chuyen di gan ban</Text>
      <FlatList
        data={rides}
        renderItem={renderRideCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.rideList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <FontAwesome name="car" size={40} color={Colors.textLight} />
            <Text style={styles.emptyText}>Chua co chuyen di nao</Text>
            <Text style={styles.emptySubtext}>Keo xuong de lam moi hoac tao chuyen moi</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  actionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  actionCardPrimary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  actionLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.primary,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  rideList: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  rideCard: {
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
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverName: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
  },
  driverCompany: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
  },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.primary,
  },
  perSeat: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
    marginLeft: 2,
  },
  routeInfo: {
    marginBottom: Spacing.md,
  },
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
    height: 16,
    backgroundColor: Colors.border,
    marginLeft: 4.5,
  },
  address: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  rideFooter: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background,
  },
  tagText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  oneOffTag: {
    backgroundColor: Colors.warning + '15',
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  emptySubtext: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
    textAlign: 'center',
  },
});
