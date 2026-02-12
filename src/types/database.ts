export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          phone: string | null;
          email: string | null;
          avatar_url: string | null;
          gender: 'male' | 'female' | 'other' | null;
          date_of_birth: string | null;
          company_name: string | null;
          office_address: string | null;
          home_area: string | null;
          role: 'driver' | 'rider' | 'both';
          chat_preference: 'quiet' | 'chatty' | 'no_preference';
          smoking: boolean;
          internal_rating_avg: number;
          total_rides: number;
          share_company: boolean;
          share_age: boolean;
          share_phone: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          phone?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          gender?: 'male' | 'female' | 'other' | null;
          date_of_birth?: string | null;
          company_name?: string | null;
          office_address?: string | null;
          home_area?: string | null;
          role?: 'driver' | 'rider' | 'both';
          chat_preference?: 'quiet' | 'chatty' | 'no_preference';
          smoking?: boolean;
          share_company?: boolean;
          share_age?: boolean;
          share_phone?: boolean;
        };
        Update: {
          id?: string;
          full_name?: string;
          phone?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          gender?: 'male' | 'female' | 'other' | null;
          date_of_birth?: string | null;
          company_name?: string | null;
          office_address?: string | null;
          home_area?: string | null;
          role?: 'driver' | 'rider' | 'both';
          chat_preference?: 'quiet' | 'chatty' | 'no_preference';
          smoking?: boolean;
          internal_rating_avg?: number;
          total_rides?: number;
          share_company?: boolean;
          share_age?: boolean;
          share_phone?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      vehicles: {
        Row: {
          id: string;
          owner_id: string;
          type: 'motorcycle' | 'car';
          brand: string;
          year_bought: number | null;
          max_seats: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          type: 'motorcycle' | 'car';
          brand: string;
          year_bought?: number | null;
          max_seats: number;
        };
        Update: {
          id?: string;
          owner_id?: string;
          type?: 'motorcycle' | 'car';
          brand?: string;
          year_bought?: number | null;
          max_seats?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      commute_routes: {
        Row: {
          id: string;
          driver_id: string;
          vehicle_id: string;
          origin_address: string;
          origin_lat: number;
          origin_lng: number;
          destination_address: string;
          dest_lat: number;
          dest_lng: number;
          departure_time: string;
          return_time: string | null;
          days_active: number[];
          available_seats: number;
          price_per_seat: number;
          notes: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          driver_id: string;
          vehicle_id: string;
          origin_address: string;
          origin_lat: number;
          origin_lng: number;
          destination_address: string;
          dest_lat: number;
          dest_lng: number;
          departure_time: string;
          return_time?: string | null;
          days_active: number[];
          available_seats: number;
          price_per_seat: number;
          notes?: string | null;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          driver_id?: string;
          vehicle_id?: string;
          origin_address?: string;
          origin_lat?: number;
          origin_lng?: number;
          destination_address?: string;
          dest_lat?: number;
          dest_lng?: number;
          departure_time?: string;
          return_time?: string | null;
          days_active?: number[];
          available_seats?: number;
          price_per_seat?: number;
          notes?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      rides: {
        Row: {
          id: string;
          route_id: string | null;
          driver_id: string;
          vehicle_id: string;
          ride_date: string;
          departure_time: string;
          origin_address: string;
          origin_lat: number;
          origin_lng: number;
          destination_address: string;
          dest_lat: number;
          dest_lng: number;
          available_seats: number;
          price_per_seat: number;
          status: 'open' | 'full' | 'in_progress' | 'completed' | 'cancelled';
          is_one_off: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          route_id?: string | null;
          driver_id: string;
          vehicle_id: string;
          ride_date: string;
          departure_time: string;
          origin_address: string;
          origin_lat: number;
          origin_lng: number;
          destination_address: string;
          dest_lat: number;
          dest_lng: number;
          available_seats: number;
          price_per_seat: number;
          status?: 'open' | 'full' | 'in_progress' | 'completed' | 'cancelled';
          is_one_off?: boolean;
        };
        Update: {
          id?: string;
          route_id?: string | null;
          driver_id?: string;
          vehicle_id?: string;
          ride_date?: string;
          departure_time?: string;
          origin_address?: string;
          origin_lat?: number;
          origin_lng?: number;
          destination_address?: string;
          dest_lat?: number;
          dest_lng?: number;
          available_seats?: number;
          price_per_seat?: number;
          status?: 'open' | 'full' | 'in_progress' | 'completed' | 'cancelled';
          is_one_off?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          ride_id: string;
          rider_id: string;
          pickup_address: string | null;
          pickup_lat: number | null;
          pickup_lng: number | null;
          seats_booked: number;
          status: 'pending' | 'accepted' | 'adjusted' | 'adjustment_accepted' | 'adjustment_rejected' | 'rejected' | 'cancelled' | 'in_progress' | 'completed';
          adjusted_pickup_address: string | null;
          adjusted_pickup_lat: number | null;
          adjusted_pickup_lng: number | null;
          adjusted_time: string | null;
          adjusted_price: number | null;
          adjustment_note: string | null;
          amount: number;
          payment_status: 'unpaid' | 'rider_confirmed' | 'driver_confirmed' | 'completed';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          ride_id: string;
          rider_id: string;
          pickup_address?: string | null;
          pickup_lat?: number | null;
          pickup_lng?: number | null;
          seats_booked?: number;
          status?: 'pending';
          amount: number;
        };
        Update: {
          id?: string;
          ride_id?: string;
          rider_id?: string;
          pickup_address?: string | null;
          pickup_lat?: number | null;
          pickup_lng?: number | null;
          seats_booked?: number;
          status?: string;
          adjusted_pickup_address?: string | null;
          adjusted_pickup_lat?: number | null;
          adjusted_pickup_lng?: number | null;
          adjusted_time?: string | null;
          adjusted_price?: number | null;
          adjustment_note?: string | null;
          amount?: number;
          payment_status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      conversations: {
        Row: {
          id: string;
          booking_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_id?: string | null;
        };
        Update: {
          id?: string;
          booking_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      conversation_members: {
        Row: {
          conversation_id: string;
          user_id: string;
        };
        Insert: {
          conversation_id: string;
          user_id: string;
        };
        Update: {
          conversation_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          type: 'text' | 'image' | 'location' | 'system';
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          type?: 'text' | 'image' | 'location' | 'system';
        };
        Update: {
          id?: string;
          conversation_id?: string;
          sender_id?: string;
          content?: string;
          type?: 'text' | 'image' | 'location' | 'system';
          created_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          ride_id: string;
          reviewer_id: string;
          reviewee_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          ride_id: string;
          reviewer_id: string;
          reviewee_id: string;
          rating: number;
          comment?: string | null;
        };
        Update: {
          id?: string;
          ride_id?: string;
          reviewer_id?: string;
          reviewee_id?: string;
          rating?: number;
          comment?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          booking_id: string;
          payer_id: string;
          receiver_id: string;
          amount: number;
          method: string;
          status: 'pending' | 'rider_confirmed' | 'driver_confirmed' | 'completed';
          confirmed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          payer_id: string;
          receiver_id: string;
          amount: number;
          method?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          payer_id?: string;
          receiver_id?: string;
          amount?: number;
          method?: string;
          status?: 'pending' | 'rider_confirmed' | 'driver_confirmed' | 'completed';
          confirmed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Convenience type aliases
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Vehicle = Database['public']['Tables']['vehicles']['Row'];
export type CommuteRoute = Database['public']['Tables']['commute_routes']['Row'];
export type Ride = Database['public']['Tables']['rides']['Row'];
export type Booking = Database['public']['Tables']['bookings']['Row'];
export type Conversation = Database['public']['Tables']['conversations']['Row'];
export type Message = Database['public']['Tables']['messages']['Row'];
export type Review = Database['public']['Tables']['reviews']['Row'];
export type Payment = Database['public']['Tables']['payments']['Row'];
