import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { BorderRadius, Colors, DaysOfWeek, FontSize, Spacing } from '@/src/constants';
import { supabase } from '@/src/lib/supabase';
import { useAuthStore } from '@/src/stores/authStore';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function CreateRideScreen() {
  const { user, vehicles } = useAuthStore();
  const [isRecurring, setIsRecurring] = useState(true);
  const [originAddress, setOriginAddress] = useState('');
  const [destAddress, setDestAddress] = useState('');
  const [departureTime, setDepartureTime] = useState('07:30');
  const [returnTime, setReturnTime] = useState('');
  const [daysActive, setDaysActive] = useState<number[]>([1, 2, 3, 4, 5]);
  const [availableSeats, setAvailableSeats] = useState(1);
  const [pricePerSeat, setPricePerSeat] = useState('');
  const [rideDate, setRideDate] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(vehicles[0]?.id || '');
  const [loading, setLoading] = useState(false);

  const toggleDay = (day: number) => {
    setDaysActive((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const vehicle = vehicles.find((v) => v.id === selectedVehicle);

  const handleCreate = async () => {
    if (!user || !selectedVehicle || !originAddress || !destAddress || !pricePerSeat) {
      Alert.alert('Thieu thong tin', 'Vui long dien day du thong tin');
      return;
    }

    setLoading(true);

    // For MVP, use placeholder coordinates (will be replaced with map picker)
    const placeholderLat = 10.7769;
    const placeholderLng = 106.7009;

    if (isRecurring) {
      // Create recurring commute route
      const { error } = await supabase.from('commute_routes').insert({
        driver_id: user.id,
        vehicle_id: selectedVehicle,
        origin_address: originAddress,
        origin_lat: placeholderLat,
        origin_lng: placeholderLng,
        destination_address: destAddress,
        dest_lat: placeholderLat + 0.05,
        dest_lng: placeholderLng + 0.05,
        departure_time: departureTime,
        return_time: returnTime || null,
        days_active: daysActive,
        available_seats: availableSeats,
        price_per_seat: parseInt(pricePerSeat),
        notes: notes || null,
      });

      if (error) {
        Alert.alert('Loi', error.message);
      } else {
        // Also create today's ride instance
        const today = new Date();
        const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay();
        if (daysActive.includes(dayOfWeek)) {
          const todayStr = today.toISOString().split('T')[0];
          await supabase.from('rides').insert({
            driver_id: user.id,
            vehicle_id: selectedVehicle,
            ride_date: todayStr,
            departure_time: `${todayStr}T${departureTime}:00+07:00`,
            origin_address: originAddress,
            origin_lat: placeholderLat,
            origin_lng: placeholderLng,
            destination_address: destAddress,
            dest_lat: placeholderLat + 0.05,
            dest_lng: placeholderLng + 0.05,
            available_seats: availableSeats,
            price_per_seat: parseInt(pricePerSeat),
          });
        }
        Alert.alert('Thanh cong', 'Da tao lo trinh thuong xuyen!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    } else {
      // Create one-off ride
      if (!rideDate) {
        Alert.alert('Thieu ngay', 'Vui long nhap ngay di');
        setLoading(false);
        return;
      }

      const { error } = await supabase.from('rides').insert({
        driver_id: user.id,
        vehicle_id: selectedVehicle,
        ride_date: rideDate,
        departure_time: `${rideDate}T${departureTime}:00+07:00`,
        origin_address: originAddress,
        origin_lat: placeholderLat,
        origin_lng: placeholderLng,
        destination_address: destAddress,
        dest_lat: placeholderLat + 0.05,
        dest_lng: placeholderLng + 0.05,
        available_seats: availableSeats,
        price_per_seat: parseInt(pricePerSeat),
        is_one_off: true,
      });

      if (error) {
        Alert.alert('Loi', error.message);
      } else {
        Alert.alert('Thanh cong', 'Da tao chuyen di!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    }

    setLoading(false);
  };

  if (vehicles.length === 0) {
    return (
      <View style={styles.noVehicle}>
        <FontAwesome name="car" size={48} color={Colors.textLight} />
        <Text style={styles.noVehicleText}>Bạn chưa đăng ký phương tiệ<nav></nav></Text>
        <Button
          title="Đăng ký phương tiện"
          onPress={() => router.push('/onboarding/vehicle')}
          size="md"
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Recurring toggle */}
      <View style={styles.toggleRow}>
        <View>
          <Text style={styles.toggleLabel}>Lo trinh thuong xuyen</Text>
          <Text style={styles.toggleDesc}>
            {isRecurring ? 'Tu dong tao chuyen hang ngay' : 'Chi tao 1 chuyen duy nhat'}
          </Text>
        </View>
        <Switch
          value={isRecurring}
          onValueChange={setIsRecurring}
          trackColor={{ false: Colors.border, true: Colors.primaryLight }}
          thumbColor={isRecurring ? Colors.primary : Colors.white}
        />
      </View>

      {/* Vehicle selector */}
      <Text style={styles.label}>Phương tiện</Text>
      <View style={styles.vehicleRow}>
        {vehicles.map((v) => (
          <TouchableOpacity
            key={v.id}
            style={[styles.vehicleChip, selectedVehicle === v.id && styles.vehicleChipActive]}
            onPress={() => {
              setSelectedVehicle(v.id);
              setAvailableSeats(Math.min(availableSeats, v.max_seats));
            }}
          >
            <FontAwesome
              name={v.type === 'motorcycle' ? 'motorcycle' : 'car'}
              size={14}
              color={selectedVehicle === v.id ? Colors.primary : Colors.textLight}
            />
            <Text style={[styles.vehicleChipText, selectedVehicle === v.id && styles.vehicleChipTextActive]}>
              {v.brand}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Route */}
      <Input
        label="Diem xuat phat *"
        placeholder="VD: 123 Nguyen Hue, Quan 1"
        value={originAddress}
        onChangeText={setOriginAddress}
      />
      <Input
        label="Diem den *"
        placeholder="VD: Toa nha Bitexco, Quan 1"
        value={destAddress}
        onChangeText={setDestAddress}
      />

      {/* Time */}
      <Input
        label="Gio xuat phat *"
        placeholder="07:30"
        value={departureTime}
        onChangeText={setDepartureTime}
      />
      {isRecurring && (
        <Input
          label="Gio ve (tuy chon)"
          placeholder="17:30"
          value={returnTime}
          onChangeText={setReturnTime}
        />
      )}

      {/* Date for one-off */}
      {!isRecurring && (
        <Input
          label="Ngay di * (YYYY-MM-DD)"
          placeholder="2025-01-15"
          value={rideDate}
          onChangeText={setRideDate}
        />
      )}

      {/* Days for recurring */}
      {isRecurring && (
        <>
          <Text style={styles.label}>Ngay hoat dong</Text>
          <View style={styles.daysRow}>
            {DaysOfWeek.map((day) => (
              <TouchableOpacity
                key={day.value}
                style={[
                  styles.dayChip,
                  daysActive.includes(day.value) && styles.dayChipActive,
                ]}
                onPress={() => toggleDay(day.value)}
              >
                <Text
                  style={[
                    styles.dayText,
                    daysActive.includes(day.value) && styles.dayTextActive,
                  ]}
                >
                  {day.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {/* Seats */}
      <Text style={styles.label}>So ghe trong</Text>
      <View style={styles.seatRow}>
        {Array.from({ length: vehicle?.max_seats || 1 }, (_, i) => i + 1).map((n) => (
          <TouchableOpacity
            key={n}
            style={[styles.seatChip, availableSeats === n && styles.seatChipActive]}
            onPress={() => setAvailableSeats(n)}
          >
            <Text style={[styles.seatText, availableSeats === n && styles.seatTextActive]}>
              {n}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Price */}
      <Input
        label="Gia moi ghe (VND) *"
        placeholder="VD: 15000"
        value={pricePerSeat}
        onChangeText={setPricePerSeat}
        keyboardType="numeric"
      />

      {/* Notes */}
      <Input
        label="Ghi chu"
        placeholder="VD: Di tu cua sau, don tai Big C..."
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <Button
        title={isRecurring ? 'Tao lo trinh' : 'Tao chuyen di'}
        onPress={handleCreate}
        loading={loading}
        size="lg"
        style={styles.createButton}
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
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  noVehicle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.background,
  },
  noVehicleText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  toggleLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
  },
  toggleDesc: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
    marginTop: 2,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  vehicleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  vehicleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  vehicleChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  vehicleChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  vehicleChipTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  daysRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  dayChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  dayChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  dayText: {
    fontSize: FontSize.xs,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  dayTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  seatRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  seatChip: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  seatChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  seatText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  seatTextActive: {
    color: Colors.white,
  },
  createButton: {
    marginTop: Spacing.lg,
  },
});
