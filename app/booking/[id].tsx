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
import { Booking, Ride, Profile } from '@/src/types/database';
import { formatVND, formatTime, formatDate } from '@/src/utils/format';
import { Colors, Spacing, FontSize, BorderRadius } from '@/src/constants';

type BookingFull = Booking & {
  ride: Ride & { driver: Profile };
  rider: Profile;
};

const statusConfig: Record<string, { label: string; color: string; icon: string }> = {
  pending: { label: 'Cho tai xe xac nhan', color: Colors.warning, icon: 'clock-o' },
  accepted: { label: 'Da duoc chap nhan', color: Colors.success, icon: 'check-circle' },
  adjusted: { label: 'Tai xe de xuat dieu chinh', color: Colors.warning, icon: 'exchange' },
  adjustment_accepted: { label: 'Da dong y dieu chinh', color: Colors.success, icon: 'check' },
  adjustment_rejected: { label: 'Tu choi dieu chinh', color: Colors.error, icon: 'times' },
  rejected: { label: 'Tai xe da tu choi', color: Colors.error, icon: 'times-circle' },
  cancelled: { label: 'Da huy', color: Colors.textLight, icon: 'ban' },
  in_progress: { label: 'Dang tren duong', color: Colors.primary, icon: 'car' },
  completed: { label: 'Hoan thanh', color: Colors.success, icon: 'flag-checkered' },
};

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const [booking, setBooking] = useState<BookingFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Adjustment fields (for driver)
  const [adjustNote, setAdjustNote] = useState('');
  const [adjustPrice, setAdjustPrice] = useState('');
  const [adjustPickup, setAdjustPickup] = useState('');
  const [showAdjustForm, setShowAdjustForm] = useState(false);

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const fetchBooking = async () => {
    const { data } = await supabase
      .from('bookings')
      .select('*, ride:rides(*, driver:profiles!rides_driver_id_fkey(*)), rider:profiles!bookings_rider_id_fkey(*)')
      .eq('id', id)
      .single();

    if (data) setBooking(data as unknown as BookingFull);
    setLoading(false);
  };

  const updateStatus = async (status: string) => {
    setActionLoading(true);
    const { error } = await supabase
      .from('bookings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) Alert.alert('Loi', error.message);
    else await fetchBooking();
    setActionLoading(false);
  };

  const handleAdjust = async () => {
    setActionLoading(true);
    const { error } = await supabase
      .from('bookings')
      .update({
        status: 'adjusted',
        adjustment_note: adjustNote || null,
        adjusted_price: adjustPrice ? parseInt(adjustPrice) : null,
        adjusted_pickup_address: adjustPickup || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) Alert.alert('Loi', error.message);
    else {
      setShowAdjustForm(false);
      await fetchBooking();
    }
    setActionLoading(false);
  };

  const handlePaymentConfirm = async () => {
    if (!booking || !user) return;
    setActionLoading(true);

    const isRider = user.id === booking.rider_id;
    const currentStatus = booking.payment_status;

    let newStatus: string;
    if (isRider) {
      newStatus = currentStatus === 'driver_confirmed' ? 'completed' : 'rider_confirmed';
    } else {
      newStatus = currentStatus === 'rider_confirmed' ? 'completed' : 'driver_confirmed';
    }

    const { error } = await supabase
      .from('bookings')
      .update({ payment_status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) Alert.alert('Loi', error.message);
    else await fetchBooking();
    setActionLoading(false);
  };

  if (loading || !booking) {
    return (
      <View style={styles.loading}>
        <Text>Dang tai...</Text>
      </View>
    );
  }

  const isDriver = user?.id === (booking.ride as any)?.driver_id;
  const isRider = user?.id === booking.rider_id;
  const status = statusConfig[booking.status] || { label: booking.status, color: Colors.textLight, icon: 'question' };
  const driver = (booking.ride as any)?.driver;
  const rider = booking.rider as any;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status banner */}
      <View style={[styles.statusBanner, { backgroundColor: status.color + '15' }]}>
        <FontAwesome name={status.icon as any} size={20} color={status.color} />
        <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
      </View>

      {/* Route */}
      <View style={styles.section}>
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: Colors.primary }]} />
          <Text style={styles.address}>{booking.pickup_address || booking.ride?.origin_address}</Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: Colors.error }]} />
          <Text style={styles.address}>{booking.ride?.destination_address}</Text>
        </View>
      </View>

      {/* Details */}
      <View style={styles.section}>
        <DetailRow label="Ngay" value={booking.ride ? formatDate(booking.ride.ride_date) : ''} />
        <DetailRow label="Gio" value={booking.ride ? formatTime(booking.ride.departure_time) : ''} />
        <DetailRow label="Gia" value={formatVND(booking.amount)} />
        <DetailRow label="Thanh toan" value={
          booking.payment_status === 'completed' ? 'Da xac nhan' :
          booking.payment_status === 'unpaid' ? 'Chua thanh toan' :
          'Dang xac nhan'
        } />
        {isRider && driver && <DetailRow label="Tai xe" value={driver.full_name} />}
        {isDriver && rider && <DetailRow label="Nguoi di" value={rider.full_name} />}
      </View>

      {/* Adjustment info */}
      {booking.status === 'adjusted' && (
        <View style={[styles.section, styles.adjustSection]}>
          <Text style={styles.sectionTitle}>De xuat dieu chinh tu tai xe</Text>
          {booking.adjusted_pickup_address && (
            <DetailRow label="Diem don moi" value={booking.adjusted_pickup_address} />
          )}
          {booking.adjusted_price && (
            <DetailRow label="Gia moi" value={formatVND(booking.adjusted_price)} />
          )}
          {booking.adjustment_note && (
            <Text style={styles.adjustNote}>{booking.adjustment_note}</Text>
          )}
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        {/* Driver actions */}
        {isDriver && booking.status === 'pending' && (
          <>
            <Button title="Chap nhan" onPress={() => updateStatus('accepted')} loading={actionLoading} size="lg" />
            <Button
              title="De xuat dieu chinh"
              onPress={() => setShowAdjustForm(true)}
              variant="outline"
              size="md"
            />
            <Button title="Tu choi" onPress={() => updateStatus('rejected')} variant="ghost" size="sm" textStyle={{ color: Colors.error }} />
          </>
        )}

        {/* Driver adjustment form */}
        {isDriver && showAdjustForm && (
          <View style={styles.adjustForm}>
            <Input label="Diem don moi" placeholder="De trong neu giu nguyen" value={adjustPickup} onChangeText={setAdjustPickup} />
            <Input label="Gia moi (VND)" placeholder="De trong neu giu nguyen" value={adjustPrice} onChangeText={setAdjustPrice} keyboardType="numeric" />
            <Input label="Ghi chu" placeholder="Ly do dieu chinh..." value={adjustNote} onChangeText={setAdjustNote} multiline />
            <Button title="Gui de xuat" onPress={handleAdjust} loading={actionLoading} size="md" />
          </View>
        )}

        {/* Rider actions for adjustment */}
        {isRider && booking.status === 'adjusted' && (
          <>
            <Button title="Dong y dieu chinh" onPress={() => updateStatus('adjustment_accepted')} loading={actionLoading} size="lg" />
            <Button title="Tu choi dieu chinh" onPress={() => updateStatus('adjustment_rejected')} variant="outline" size="md" />
          </>
        )}

        {/* Driver: start/complete ride */}
        {isDriver && (booking.status === 'accepted' || booking.status === 'adjustment_accepted') && (
          <Button title="Bat dau chuyen di" onPress={() => updateStatus('in_progress')} loading={actionLoading} size="lg" />
        )}
        {isDriver && booking.status === 'in_progress' && (
          <Button title="Hoan thanh chuyen di" onPress={() => updateStatus('completed')} loading={actionLoading} size="lg" />
        )}

        {/* Payment confirmation */}
        {(booking.status === 'completed' || booking.status === 'in_progress') && booking.payment_status !== 'completed' && (
          <Button
            title={isRider ? 'Xac nhan da thanh toan' : 'Xac nhan da nhan tien'}
            onPress={handlePaymentConfirm}
            loading={actionLoading}
            variant="outline"
            size="md"
          />
        )}

        {/* Chat button */}
        {booking.status !== 'rejected' && booking.status !== 'cancelled' && (
          <Button
            title="Nhan tin"
            onPress={async () => {
              const { data } = await supabase
                .from('conversations')
                .select('id')
                .eq('booking_id', booking.id)
                .single();
              if (data) router.push(`/chat/${data.id}`);
            }}
            variant="ghost"
            size="md"
            icon={<FontAwesome name="comment" size={16} color={Colors.primary} />}
          />
        )}

        {/* Cancel */}
        {['pending', 'accepted', 'adjusted', 'adjustment_accepted'].includes(booking.status) && (
          <Button
            title="Huy dat chuyen"
            onPress={() => {
              Alert.alert('Huy chuyen', 'Ban co chac chan muon huy?', [
                { text: 'Khong', style: 'cancel' },
                { text: 'Huy chuyen', style: 'destructive', onPress: () => updateStatus('cancelled') },
              ]);
            }}
            variant="ghost"
            size="sm"
            textStyle={{ color: Colors.error }}
          />
        )}
      </View>
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: Spacing.xxl },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  statusText: { fontSize: FontSize.md, fontWeight: '600' },
  section: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  routeLine: { width: 1, height: 20, backgroundColor: Colors.border, marginLeft: 4.5, marginVertical: 4 },
  address: { flex: 1, fontSize: FontSize.md, color: Colors.text },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '30',
  },
  detailLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  detailValue: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  adjustSection: { borderLeftWidth: 3, borderLeftColor: Colors.warning },
  adjustNote: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.sm, fontStyle: 'italic' },
  actions: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  adjustForm: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
});
