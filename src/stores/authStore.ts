import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/src/lib/supabase';
import { Database, Profile, Vehicle } from '@/src/types/database';

type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  vehicles: Vehicle[];
  isLoading: boolean;
  isOnboarded: boolean;

  initialize: () => Promise<void>;
  setSession: (session: Session | null) => void;
  fetchProfile: () => Promise<void>;
  fetchVehicles: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
  addVehicle: (data: Omit<Vehicle, 'id' | 'created_at' | 'owner_id'>) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  vehicles: [],
  isLoading: true,
  isOnboarded: false,

  initialize: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    set({ session, user: session?.user ?? null });

    if (session?.user) {
      await get().fetchProfile();
      await get().fetchVehicles();
    }

    set({ isLoading: false });

    // Listen for auth changes
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
      if (session?.user) {
        get().fetchProfile();
        get().fetchVehicles();
      } else {
        set({ profile: null, vehicles: [], isOnboarded: false });
      }
    });
  },

  setSession: (session) => {
    set({ session, user: session?.user ?? null });
  },

  fetchProfile: async () => {
    const user = get().user;
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (data && !error) {
      set({
        profile: data,
        isOnboarded: !!data.full_name && !!data.gender,
      });
    }
  },

  fetchVehicles: async () => {
    const user = get().user;
    if (!user) return;

    const { data } = await supabase
      .from('vehicles')
      .select('*')
      .eq('owner_id', user.id);

    if (data) {
      set({ vehicles: data });
    }
  },

  updateProfile: async (updates) => {
    const user = get().user;
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() } as ProfileUpdate)
      .eq('id', user.id)
      .select()
      .single();

    if (data && !error) {
      set({
        profile: data,
        isOnboarded: !!data.full_name && !!data.gender,
      });
    }
  },

  addVehicle: async (vehicleData) => {
    const user = get().user;
    if (!user) return;

    const { data, error } = await supabase
      .from('vehicles')
      .insert({ ...vehicleData, owner_id: user.id })
      .select()
      .single();

    if (data && !error) {
      set({ vehicles: [...get().vehicles, data] });
    }
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({
      session: null,
      user: null,
      profile: null,
      vehicles: [],
      isOnboarded: false,
    });
  },
}));
