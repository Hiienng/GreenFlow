-- ==========================================
-- GreenFlow Database Schema
-- Community-based ride-sharing for office workers
-- ==========================================

-- ==========================================
-- PROFILES & USERS
-- ==========================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE,
  email TEXT,
  avatar_url TEXT,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  date_of_birth DATE,
  company_name TEXT,
  office_address TEXT,
  home_area TEXT,
  role TEXT DEFAULT 'both' CHECK (role IN ('driver', 'rider', 'both')),
  -- Comfort preferences
  chat_preference TEXT DEFAULT 'no_preference' CHECK (chat_preference IN ('quiet', 'chatty', 'no_preference')),
  smoking BOOLEAN DEFAULT false,
  -- Internal (hidden from users)
  internal_rating_avg DECIMAL(3,2) DEFAULT 5.00,
  total_rides INT DEFAULT 0,
  -- Contact sharing preferences
  share_company BOOLEAN DEFAULT false,
  share_age BOOLEAN DEFAULT false,
  share_phone BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- VEHICLES
-- ==========================================
CREATE TABLE vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES profiles NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('motorcycle', 'car')),
  brand TEXT NOT NULL,
  year_bought INT,
  max_seats INT NOT NULL CHECK (max_seats >= 1 AND max_seats <= 4),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- COMMUTE ROUTES (recurring)
-- ==========================================
CREATE TABLE commute_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID REFERENCES profiles NOT NULL,
  vehicle_id UUID REFERENCES vehicles NOT NULL,
  origin_address TEXT NOT NULL,
  origin_lat DECIMAL(10,7) NOT NULL,
  origin_lng DECIMAL(10,7) NOT NULL,
  destination_address TEXT NOT NULL,
  dest_lat DECIMAL(10,7) NOT NULL,
  dest_lng DECIMAL(10,7) NOT NULL,
  departure_time TIME NOT NULL,
  return_time TIME,
  days_active INT[] NOT NULL,
  available_seats INT NOT NULL,
  price_per_seat INT NOT NULL,
  notes TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- RIDES (daily instances — from routes OR one-off)
-- ==========================================
CREATE TABLE rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID REFERENCES commute_routes,
  driver_id UUID REFERENCES profiles NOT NULL,
  vehicle_id UUID REFERENCES vehicles NOT NULL,
  ride_date DATE NOT NULL,
  departure_time TIMESTAMPTZ NOT NULL,
  origin_address TEXT NOT NULL,
  origin_lat DECIMAL(10,7) NOT NULL,
  origin_lng DECIMAL(10,7) NOT NULL,
  destination_address TEXT NOT NULL,
  dest_lat DECIMAL(10,7) NOT NULL,
  dest_lng DECIMAL(10,7) NOT NULL,
  available_seats INT NOT NULL,
  price_per_seat INT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'full', 'in_progress', 'completed', 'cancelled')),
  is_one_off BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- BOOKINGS (with negotiation support)
-- ==========================================
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID REFERENCES rides NOT NULL,
  rider_id UUID REFERENCES profiles NOT NULL,
  pickup_address TEXT,
  pickup_lat DECIMAL(10,7),
  pickup_lng DECIMAL(10,7),
  seats_booked INT DEFAULT 1,
  status TEXT DEFAULT 'pending' CHECK (status IN (
    'pending',
    'accepted',
    'adjusted',
    'adjustment_accepted',
    'adjustment_rejected',
    'rejected',
    'cancelled',
    'in_progress',
    'completed'
  )),
  -- Adjustment fields (driver counter-proposal)
  adjusted_pickup_address TEXT,
  adjusted_pickup_lat DECIMAL(10,7),
  adjusted_pickup_lng DECIMAL(10,7),
  adjusted_time TIMESTAMPTZ,
  adjusted_price INT,
  adjustment_note TEXT,
  -- Payment
  amount INT NOT NULL,
  payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'rider_confirmed', 'driver_confirmed', 'completed')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- CHAT
-- ==========================================
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE conversation_members (
  conversation_id UUID REFERENCES conversations ON DELETE CASCADE,
  user_id UUID REFERENCES profiles ON DELETE CASCADE,
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations NOT NULL,
  sender_id UUID REFERENCES profiles NOT NULL,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'text' CHECK (type IN ('text', 'image', 'location', 'system')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- REVIEWS (hidden from users, system-only)
-- ==========================================
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID REFERENCES rides NOT NULL,
  reviewer_id UUID REFERENCES profiles NOT NULL,
  reviewee_id UUID REFERENCES profiles NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(ride_id, reviewer_id, reviewee_id)
);

-- ==========================================
-- PAYMENTS (cash tracking)
-- ==========================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings NOT NULL,
  payer_id UUID REFERENCES profiles NOT NULL,
  receiver_id UUID REFERENCES profiles NOT NULL,
  amount INT NOT NULL,
  method TEXT DEFAULT 'cash',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'rider_confirmed', 'driver_confirmed', 'completed')),
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==========================================
-- INDEXES
-- ==========================================
CREATE INDEX idx_rides_date_status ON rides(ride_date, status);
CREATE INDEX idx_rides_driver ON rides(driver_id);
CREATE INDEX idx_rides_location ON rides(origin_lat, origin_lng, dest_lat, dest_lng);
CREATE INDEX idx_bookings_rider ON bookings(rider_id);
CREATE INDEX idx_bookings_ride ON bookings(ride_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at);
CREATE INDEX idx_commute_routes_active ON commute_routes(is_active, driver_id);

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE commute_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all profiles, update their own
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Vehicles: owners can CRUD, others can read
CREATE POLICY "Vehicles are viewable by everyone" ON vehicles FOR SELECT USING (true);
CREATE POLICY "Users can manage own vehicles" ON vehicles FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Users can update own vehicles" ON vehicles FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Users can delete own vehicles" ON vehicles FOR DELETE USING (auth.uid() = owner_id);

-- Commute routes: drivers can CRUD, others can read active
CREATE POLICY "Active routes are viewable" ON commute_routes FOR SELECT USING (is_active = true OR auth.uid() = driver_id);
CREATE POLICY "Drivers can create routes" ON commute_routes FOR INSERT WITH CHECK (auth.uid() = driver_id);
CREATE POLICY "Drivers can update own routes" ON commute_routes FOR UPDATE USING (auth.uid() = driver_id);

-- Rides: everyone can see open rides, drivers manage their own
CREATE POLICY "Open rides are viewable" ON rides FOR SELECT USING (status = 'open' OR auth.uid() = driver_id);
CREATE POLICY "Drivers can create rides" ON rides FOR INSERT WITH CHECK (auth.uid() = driver_id);
CREATE POLICY "Drivers can update own rides" ON rides FOR UPDATE USING (auth.uid() = driver_id);

-- Bookings: rider and driver can see their bookings
CREATE POLICY "Users can see own bookings" ON bookings FOR SELECT USING (
  auth.uid() = rider_id OR
  auth.uid() IN (SELECT driver_id FROM rides WHERE id = bookings.ride_id)
);
CREATE POLICY "Riders can create bookings" ON bookings FOR INSERT WITH CHECK (auth.uid() = rider_id);
CREATE POLICY "Booking parties can update" ON bookings FOR UPDATE USING (
  auth.uid() = rider_id OR
  auth.uid() IN (SELECT driver_id FROM rides WHERE id = bookings.ride_id)
);

-- Conversations: members only
CREATE POLICY "Members can see conversations" ON conversations FOR SELECT USING (
  id IN (SELECT conversation_id FROM conversation_members WHERE user_id = auth.uid())
);
CREATE POLICY "Authenticated can create conversations" ON conversations FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Conversation members
CREATE POLICY "Members can see members" ON conversation_members FOR SELECT USING (
  conversation_id IN (SELECT conversation_id FROM conversation_members cm WHERE cm.user_id = auth.uid())
);
CREATE POLICY "Authenticated can add members" ON conversation_members FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Messages: conversation members only
CREATE POLICY "Members can read messages" ON messages FOR SELECT USING (
  conversation_id IN (SELECT conversation_id FROM conversation_members WHERE user_id = auth.uid())
);
CREATE POLICY "Members can send messages" ON messages FOR INSERT WITH CHECK (
  auth.uid() = sender_id AND
  conversation_id IN (SELECT conversation_id FROM conversation_members WHERE user_id = auth.uid())
);

-- Reviews: reviewers can create, system reads
CREATE POLICY "Users can see own reviews" ON reviews FOR SELECT USING (
  auth.uid() = reviewer_id OR auth.uid() = reviewee_id
);
CREATE POLICY "Users can create reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

-- Payments: payer and receiver can see/update
CREATE POLICY "Payment parties can see" ON payments FOR SELECT USING (
  auth.uid() = payer_id OR auth.uid() = receiver_id
);
CREATE POLICY "Authenticated can create payments" ON payments FOR INSERT WITH CHECK (auth.uid() = payer_id);
CREATE POLICY "Payment parties can update" ON payments FOR UPDATE USING (
  auth.uid() = payer_id OR auth.uid() = receiver_id
);

-- ==========================================
-- TRIGGER: auto-create profile on user signup
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.phone,
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
