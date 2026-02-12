import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { BorderRadius, Colors, FontSize, Spacing, VehicleTypes } from '@/src/constants';
import { useAuthStore } from '@/src/stores/authStore';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function VehicleScreen() {
  const { addVehicle } = useAuthStore();
  const [vehicleType, setVehicleType] = useState<'motorcycle' | 'car'>('motorcycle');
  const [brand, setBrand] = useState('');
  const [yearBought, setYearBought] = useState('');
  const [maxSeats, setMaxSeats] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!brand.trim()) return;

    setLoading(true);
    await addVehicle({
      type: vehicleType,
      brand: brand.trim(),
      year_bought: yearBought ? parseInt(yearBought) : null,
      max_seats: maxSeats,
    });
    setLoading(false);
    router.replace('/(tabs)/home');
  };

  const vehicleMaxSeats = vehicleType === 'motorcycle' ? 1 : 4;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.step}>Buoc 3/3</Text>
      <Text style={styles.title}></Text>
      <Text style={styles.subtitle}>
        Dang ky xe de bat dau chia se hanh trinh
      </Text>

      {/* Vehicle type */}
      <Text style={styles.label}>Loai xe</Text>
      <View style={styles.typeRow}>
        {(Object.entries(VehicleTypes) as [string, { label: string; maxSeats: number }][]).map(
          ([key, val]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.typeCard,
                vehicleType === key && styles.typeCardActive,
              ]}
              onPress={() => {
                setVehicleType(key as 'motorcycle' | 'car');
                setMaxSeats(key === 'motorcycle' ? 1 : 1);
              }}
            >
              <FontAwesome
                name={key === 'motorcycle' ? 'motorcycle' : 'car'}
                size={28}
                color={vehicleType === key ? Colors.primary : Colors.textLight}
              />
              <Text
                style={[
                  styles.typeLabel,
                  vehicleType === key && styles.typeLabelActive,
                ]}
              >
                {val.label}
              </Text>
            </TouchableOpacity>
          )
        )}
      </View>

      {/* Brand */}
      <Input
        label="Hang xe *"
        placeholder={vehicleType === 'motorcycle' ? 'VD: Honda Wave, Yamaha Exciter' : 'VD: Toyota Vios, Hyundai i10'}
        value={brand}
        onChangeText={setBrand}
      />

      {/* Year */}
      <Input
        label="Nam mua"
        placeholder="VD: 2022"
        value={yearBought}
        onChangeText={setYearBought}
        keyboardType="numeric"
      />

      {/* Seats */}
      {vehicleType === 'car' && (
        <>
          <Text style={styles.label}>So ghe trong</Text>
          <View style={styles.seatRow}>
            {[1, 2, 3, 4].map((n) => (
              <TouchableOpacity
                key={n}
                style={[
                  styles.seatChip,
                  maxSeats === n && styles.seatChipActive,
                ]}
                onPress={() => setMaxSeats(n)}
              >
                <Text
                  style={[
                    styles.seatText,
                    maxSeats === n && styles.seatTextActive,
                  ]}
                >
                  {n}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <Button
        title="Hoan tat"
        onPress={handleSave}
        loading={loading}
        disabled={!brand.trim()}
        size="lg"
        style={styles.button}
      />

      <Button
        title="Bo qua, them sau"
        onPress={() => router.replace('/(tabs)/home')}
        variant="ghost"
        size="sm"
        style={styles.skipButton}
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
  label: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  typeRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  typeCard: {
    flex: 1,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.white,
    gap: Spacing.sm,
  },
  typeCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '08',
  },
  typeLabel: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  typeLabelActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  seatRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  seatChip: {
    width: 48,
    height: 48,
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
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  seatTextActive: {
    color: Colors.white,
  },
  button: {
    marginTop: Spacing.lg,
  },
  skipButton: {
    marginTop: Spacing.md,
    alignSelf: 'center',
  },
});
