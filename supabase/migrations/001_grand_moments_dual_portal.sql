-- =============================================================================
-- GRAND MOMENTS – DUAL PORTAL FUNCTION HALL BOOKING & MANAGEMENT SYSTEM
-- Supabase PostgreSQL Migration: 001_grand_moments_dual_portal.sql
-- Safe to run once on a fresh project or extend an existing schema (IF NOT EXISTS).
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- 1. PROFILES & ROLE-BASED ACCESS
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('customer', 'owner')),
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Helper function for RLS owner checks
CREATE OR REPLACE FUNCTION public.is_verified_owner(uid UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = uid AND role = 'owner' AND verified = true
  );
$$;

-- 2. FUNCTION HALLS & IMAGES
CREATE TABLE IF NOT EXISTS public.function_halls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_tag TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  floating_capacity INTEGER NOT NULL CHECK (floating_capacity >= capacity),
  dimensions TEXT,
  area_sqft TEXT,
  ceiling_height TEXT,
  ac_availability TEXT,
  parking_capacity TEXT,
  dining_facilities TEXT,
  stage_options TEXT,
  catering_availability TEXT,
  rooms TEXT,
  starting_price NUMERIC(12,2) NOT NULL CHECK (starting_price >= 0),
  suitable_for TEXT[] NOT NULL DEFAULT '{}',
  highlights TEXT[] NOT NULL DEFAULT '{}',
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  primary_image TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hall_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hall_id UUID NOT NULL REFERENCES public.function_halls(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  caption TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. CONFIGURABLE TIME SLOTS
CREATE TABLE IF NOT EXISTS public.hall_time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hall_id UUID REFERENCES public.function_halls(id) ON DELETE CASCADE, -- NULL = global default
  name TEXT NOT NULL,
  duration_label TEXT NOT NULL,
  start_minute INTEGER NOT NULL CHECK (start_minute >= 0 AND start_minute < 1440),
  end_minute INTEGER NOT NULL CHECK (end_minute > start_minute AND end_minute <= 1440),
  price_multiplier NUMERIC(6,3) NOT NULL DEFAULT 1.0,
  fixed_price NUMERIC(12,2),
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. BLOCKED DATES & AVAILABILITY CACHE
CREATE TABLE IF NOT EXISTS public.blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hall_id UUID NOT NULL REFERENCES public.function_halls(id) ON DELETE CASCADE,
  date_key DATE NOT NULL,
  reason TEXT NOT NULL,
  block_type TEXT NOT NULL CHECK (block_type IN ('Holiday', 'Maintenance', 'Owner Reserved')),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (hall_id, date_key)
);

CREATE TABLE IF NOT EXISTS public.hall_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hall_id UUID NOT NULL REFERENCES public.function_halls(id) ON DELETE CASCADE,
  date_key DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('available', 'partial', 'booked', 'blocked')),
  available_slots INTEGER NOT NULL DEFAULT 0,
  total_slots INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (hall_id, date_key)
);

-- 5. CUSTOMERS & BOOKINGS (WITH GIST OVERLAP PREVENTION)
CREATE TABLE IF NOT EXISTS public.booking_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hall_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT UNIQUE NOT NULL,
  hall_id UUID NOT NULL REFERENCES public.function_halls(id) ON DELETE RESTRICT,
  customer_id UUID NOT NULL REFERENCES public.booking_customers(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  slot_id UUID REFERENCES public.hall_time_slots(id) ON DELETE SET NULL,
  event_name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_date DATE NOT NULL,
  start_minute INTEGER NOT NULL CHECK (start_minute >= 0 AND start_minute < 1440),
  end_minute INTEGER NOT NULL CHECK (end_minute > start_minute AND end_minute <= 1440),
  slot_label TEXT NOT NULL,
  guest_count INTEGER NOT NULL CHECK (guest_count > 0),
  status TEXT NOT NULL CHECK (status IN (
    'Pending',
    'Temporarily Reserved',
    'Confirmed',
    'Rejected',
    'Cancelled',
    'Completed'
  )),
  hold_expires_at TIMESTAMPTZ,
  total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount >= 0),
  advance_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  pending_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'Unpaid' CHECK (
    payment_status IN ('Unpaid', 'Partial', 'Paid', 'Refund Pending', 'Refunded')
  ),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Database-level double-booking protection using GiST range exclusion:
  CONSTRAINT no_overlapping_active_bookings EXCLUDE USING gist (
    hall_id WITH =,
    event_date WITH =,
    int4range(start_minute, end_minute) WITH &&
  ) WHERE (status IN ('Pending', 'Temporarily Reserved', 'Confirmed'))
);

CREATE TABLE IF NOT EXISTS public.booking_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.hall_bookings(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  changed_by UUID REFERENCES public.profiles(id),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. PAYMENTS & CANCELLATIONS
CREATE TABLE IF NOT EXISTS public.booking_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.hall_bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.booking_customers(id),
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_type TEXT NOT NULL CHECK (payment_type IN ('Advance', 'Balance', 'Refund')),
  method TEXT NOT NULL CHECK (method IN ('Cash', 'UPI', 'Bank Transfer', 'Online Gateway')),
  reference_no TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Verified', 'Pending', 'Refunded')),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  recorded_by UUID REFERENCES public.profiles(id),
  notes TEXT,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.booking_cancellations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.hall_bookings(id) ON DELETE CASCADE,
  requested_by UUID REFERENCES public.profiles(id),
  reason TEXT NOT NULL,
  policy_tier TEXT NOT NULL,
  refund_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
  refund_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('Requested', 'Approved', 'Rejected')),
  admin_note TEXT,
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. PUBLIC ENQUIRIES & OWNER SETTINGS
CREATE TABLE IF NOT EXISTS public.booking_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_ref TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  event_type TEXT NOT NULL,
  hall_id UUID REFERENCES public.function_halls(id) ON DELETE SET NULL,
  event_date DATE,
  guest_count INTEGER,
  requirements TEXT,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Converted', 'Closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.owner_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  business_name TEXT NOT NULL DEFAULT 'Grand Moments Function Halls',
  hold_duration_minutes INTEGER NOT NULL DEFAULT 20,
  default_advance_percentage NUMERIC(5,2) NOT NULL DEFAULT 25,
  tax_rate_percent NUMERIC(5,2) NOT NULL DEFAULT 18,
  cancellation_policy JSONB NOT NULL DEFAULT '[
    {"daysBefore": 30, "refundPercent": 80, "label": "30+ days prior (80% refund)"},
    {"daysBefore": 15, "refundPercent": 50, "label": "15–29 days prior (50% refund)"},
    {"daysBefore": 7, "refundPercent": 25, "label": "7–14 days prior (25% refund)"},
    {"daysBefore": 0, "refundPercent": 0, "label": "Under 7 days (Non-refundable)"}
  ]'::jsonb,
  contact_phone TEXT NOT NULL DEFAULT '+91 98765 43210',
  contact_email TEXT NOT NULL DEFAULT 'bookings@grandmoments.example',
  address TEXT NOT NULL DEFAULT 'MVP Colony, Visakhapatnam, Andhra Pradesh, India',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. INDEXES
CREATE INDEX IF NOT EXISTS idx_bookings_hall_date ON public.hall_bookings (hall_id, event_date);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.hall_bookings (user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.hall_bookings (status);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.booking_payments (booking_id);
CREATE INDEX IF NOT EXISTS idx_availability_hall_date ON public.hall_availability (hall_id, date_key);
CREATE INDEX IF NOT EXISTS idx_blocked_hall_date ON public.blocked_dates (hall_id, date_key);
CREATE INDEX IF NOT EXISTS idx_slots_hall ON public.hall_time_slots (hall_id);

-- 9. ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.function_halls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_cancellations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_settings ENABLE ROW LEVEL SECURITY;

-- Public read policies (catalog & availability only — NEVER customer/financial data!)
CREATE POLICY "Public read active halls" ON public.function_halls FOR SELECT USING (is_active = true OR public.is_verified_owner(auth.uid()));
CREATE POLICY "Public read hall images" ON public.hall_images FOR SELECT USING (true);
CREATE POLICY "Public read active slots" ON public.hall_time_slots FOR SELECT USING (is_active = true OR public.is_verified_owner(auth.uid()));
CREATE POLICY "Public read availability" ON public.hall_availability FOR SELECT USING (true);
CREATE POLICY "Public read blocked dates" ON public.blocked_dates FOR SELECT USING (true);
CREATE POLICY "Public create enquiry" ON public.booking_enquiries FOR INSERT WITH CHECK (true);

-- Customer own-data policies
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (id = auth.uid() OR public.is_verified_owner(auth.uid()));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Users view own roles" ON public.user_roles FOR SELECT USING (user_id = auth.uid() OR public.is_verified_owner(auth.uid()));
CREATE POLICY "Customers view own bookings" ON public.hall_bookings FOR SELECT USING (user_id = auth.uid() OR public.is_verified_owner(auth.uid()));
CREATE POLICY "Customers view own payments" ON public.booking_payments FOR SELECT USING (
  public.is_verified_owner(auth.uid()) OR
  EXISTS (SELECT 1 FROM public.hall_bookings b WHERE b.id = booking_id AND b.user_id = auth.uid())
);
CREATE POLICY "Customers view own cancellations" ON public.booking_cancellations FOR SELECT USING (
  public.is_verified_owner(auth.uid()) OR requested_by = auth.uid()
);
CREATE POLICY "Customers view own booking history" ON public.booking_status_history FOR SELECT USING (
  public.is_verified_owner(auth.uid()) OR
  EXISTS (SELECT 1 FROM public.hall_bookings b WHERE b.id = booking_id AND b.user_id = auth.uid())
);

-- Owner full-access policies
CREATE POLICY "Owner manages halls" ON public.function_halls FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages hall images" ON public.hall_images FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages slots" ON public.hall_time_slots FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages blocked dates" ON public.blocked_dates FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages availability" ON public.hall_availability FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages customers" ON public.booking_customers FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages bookings" ON public.hall_bookings FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages payments" ON public.booking_payments FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages cancellations" ON public.booking_cancellations FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages enquiries" ON public.booking_enquiries FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Owner manages settings" ON public.owner_settings FOR ALL USING (public.is_verified_owner(auth.uid()));
CREATE POLICY "Public read non-sensitive settings" ON public.owner_settings FOR SELECT USING (true);

-- 10. REALTIME PUBLICATION
ALTER PUBLICATION supabase_realtime ADD TABLE
  public.hall_bookings,
  public.hall_availability,
  public.blocked_dates,
  public.hall_time_slots,
  public.booking_payments,
  public.booking_cancellations;

-- 11. ATOMIC TRANSACTIONAL BOOKING RPC
CREATE OR REPLACE FUNCTION public.create_booking_atomic(
  p_hall_id UUID,
  p_user_id UUID,
  p_slot_id UUID,
  p_event_name TEXT,
  p_event_type TEXT,
  p_event_date DATE,
  p_start_minute INTEGER,
  p_end_minute INTEGER,
  p_slot_label TEXT,
  p_guest_count INTEGER,
  p_total_amount NUMERIC,
  p_hold_minutes INTEGER DEFAULT 20,
  p_status TEXT DEFAULT 'Temporarily Reserved'
) RETURNS public.hall_bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_id UUID;
  v_booking public.hall_bookings;
  v_ref TEXT;
BEGIN
  -- 0. Caller authorization guard (prevents spoofing another user_id!)
  IF auth.uid() IS NULL OR (auth.uid() <> p_user_id AND NOT public.is_verified_owner(auth.uid())) THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  -- 1. Expire abandoned holds
  UPDATE public.hall_bookings
  SET status = 'Cancelled', updated_at = now()
  WHERE status = 'Temporarily Reserved' AND hold_expires_at <= now();

  -- 2. Verify date is not blocked
  IF EXISTS (SELECT 1 FROM public.blocked_dates WHERE hall_id = p_hall_id AND date_key = p_event_date) THEN
    RAISE EXCEPTION 'DATE_BLOCKED';
  END IF;

  -- 3. Ensure customer profile record exists
  SELECT id INTO v_customer_id FROM public.booking_customers WHERE user_id = p_user_id LIMIT 1;
  IF v_customer_id IS NULL THEN
    INSERT INTO public.booking_customers (user_id, full_name, phone, email)
    SELECT id, full_name, COALESCE(phone, ''), email FROM public.profiles WHERE id = p_user_id
    RETURNING id INTO v_customer_id;
  END IF;

  -- 4. Insert booking (GiST constraint enforces zero overlap under concurrency)
  v_ref := 'GM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  INSERT INTO public.hall_bookings (
    booking_ref, hall_id, customer_id, user_id, slot_id, event_name, event_type,
    event_date, start_minute, end_minute, slot_label, guest_count, status,
    hold_expires_at, total_amount, pending_amount
  ) VALUES (
    v_ref, p_hall_id, v_customer_id, p_user_id, p_slot_id, p_event_name, p_event_type,
    p_event_date, p_start_minute, p_end_minute, p_slot_label, p_guest_count, p_status,
    CASE WHEN p_status = 'Temporarily Reserved' THEN now() + make_interval(mins => p_hold_minutes) ELSE NULL END,
    p_total_amount, p_total_amount
  ) RETURNING * INTO v_booking;

  INSERT INTO public.booking_status_history (booking_id, previous_status, new_status, changed_by, note)
  VALUES (v_booking.id, NULL, v_booking.status, p_user_id, 'Booking created via atomic RPC');

  RETURN v_booking;
END;
$$;

REVOKE ALL ON FUNCTION public.create_booking_atomic(UUID, UUID, UUID, TEXT, TEXT, DATE, INTEGER, INTEGER, TEXT, INTEGER, NUMERIC, INTEGER, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_booking_atomic(UUID, UUID, UUID, TEXT, TEXT, DATE, INTEGER, INTEGER, TEXT, INTEGER, NUMERIC, INTEGER, TEXT) TO authenticated;
