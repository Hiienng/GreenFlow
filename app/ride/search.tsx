import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { supabase } from '@/src/lib/supabase';
import { Ride, Profile } from '@/src/types/database';
import { formatVND, formatTime, formatDate } from '@/src/utils/format';
import { Colors, Spacing, FontSize, BorderRadius } from '@/src/constants';

type RideWithDriver = Ride & { driver: Pick<Profile, 'full_name' | 'company_name' | 'chat_preference' | 'smoking'> };

export default function SearchRideScreen() {
  const [destination, setDestination] = useState('');
  const [time, setTime] = useState('');
  const [results, setResults] = useState<RideWithDriver[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);

    const today = new Date().toISOString().split('T')[0];

    let query = supabase
      .from('rides')
      .select('*, driver:profiles!rides_driver_id_fkey(full_name, company_name, chat_preference, smoking)')
      .eq('status', 'open')
      .gte('ride_date', today)
      .gt('available_seats', 0)
      .order('departure_time', { ascending: true })
      .limit(30);

    // Filter by destination text (simple text search for MVP)
    if (destination.trim()) {
      query = query.ilike('destination_address', `%${destination.trim()}%`);
    }

    const { data } = await query;

    if (data) {
      setResults(data as unknown as RideWithDriver[]);
    }

    setLoading(false);
  };

  const renderResult = ({ item }: { item: RideWithDriver }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/ride/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={styles.driverInfo}>
          <View style={styles.avatarSmall}>
            <FontAwesome name="user" size={12} color={Colors.white} />
          </View>
          <Text style={styles.driverName}>{(item.driver as any)?.full_name}</Text>
        </View>
        <Text style={styles.price}>{formatVND(item.price_per_seat)}</Text>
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

      <View style={styles.tags}>
        <View style={styles.tag}>
          <FontAwesome name="clock-o" size={11} color={Colors.textSecondary} />
          <Text style={styles.tagText}>{formatTime(item.departure_time)}</Text>
        </View>
        <View style={styles.tag}>
          <FontAwesome name="calendar" size={11} color={Colors.textSecondary} />
          <Text style={styles.tagText}>{formatDate(item.ride_date)}</Text>
        </View>
        <View style={styles.tag}>
          <FontAwesome name="user" size={11} color={Colors.textSecondary} />
          <Text style={styles.tagText}>{item.available_seats} ghe</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Input
          placeholder="Nhap diem den (VD: Quan 1, Bitexco...)"
          value={destination}
          onChangeText={setDestination}
          containerStyle={styles.searchInput}
          icon={<FontAwesome name="map-marker" size={16} color={Colors.textLight} />}
        />
        <Input
          placeholder="Gio (VD: 07:30)"
          value={time}
          onChangeText={setTime}
          containerStyle={styles.timeInput}
          icon={<FontAwesome name="clock-o" size={16} color={Colors.textLight} />}
        />
        <Button
          title="Tim"
          onPress={handleSearch}
          loading={loading}
          size="md"
          style={styles.searchButton}
        />
      </View>

      <FlatList
        data={results}
        renderItem={renderResult}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.resultsList}
        ListEmptyComponent={
          searched ? (
            <View style={styles.empty}>
              <FontAwesome name="search" size={36} color={Colors.textLight} />
              <Text style={styles.emptyText}>Khong tim thay chuyen di phu hop</Text>
              <Text style={styles.emptySubtext}>Thu thay doi tu khoa hoac gio xuat phat</Text>
            </View>
          ) : (
            <View style={styles.empty}>
              <FontAwesome name="search" size={36} color={Colors.textLight} />
              <Text style={styles.emptyText}>Nhap diem den de tim chuyen</Text>
            </View>
          )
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
  searchBar: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '50',
  },
  searchInput: {
    marginBottom: Spacing.sm,
  },
  timeInput: {
    marginBottom: Spacing.sm,
  },
  searchButton: {
    marginBottom: Spacing.xs,
  },
  resultsList: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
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
    marginBottom: Spacing.sm,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverName: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
  },
  price: {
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
  tags: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.background,
  },
  tagText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  emptySubtext: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
  },
});
