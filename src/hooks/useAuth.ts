import { useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '@/src/lib/supabase';
import { useAuthStore } from '@/src/stores/authStore';

export function useAuth() {
  const [loading, setLoading] = useState(false);

  const signInWithPhone = async (phone: string) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone });
    setLoading(false);

    if (error) {
      Alert.alert('Loi', error.message);
      return false;
    }
    return true;
  };

  const signInWithEmail = async (email: string) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ email });
    setLoading(false);

    if (error) {
      Alert.alert('Loi', error.message);
      return false;
    }
    return true;
  };

  const verifyOtp = async (phone: string, token: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });
    setLoading(false);

    if (error) {
      Alert.alert('Loi', error.message);
      return false;
    }

    if (data.session) {
      useAuthStore.getState().setSession(data.session);
      await useAuthStore.getState().fetchProfile();
    }
    return true;
  };

  const verifyEmailOtp = async (email: string, token: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    setLoading(false);

    if (error) {
      Alert.alert('Loi', error.message);
      return false;
    }

    if (data.session) {
      useAuthStore.getState().setSession(data.session);
      await useAuthStore.getState().fetchProfile();
    }
    return true;
  };

  return {
    loading,
    signInWithPhone,
    signInWithEmail,
    verifyOtp,
    verifyEmailOtp,
  };
}
