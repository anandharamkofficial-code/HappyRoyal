-- ============================================================================
-- HAPPY ROYAL — MIGRATION: CREATE public.site_content & CHECK ALL APP TABLES
-- ============================================================================
-- File: supabase/migrations/20261223_create_site_content_and_missing_tables.sql
-- Safe to run repeatedly on an existing database:
--   * Does NOT modify, drop, or overwrite public.admin_users or auth users.
--   * Uses CREATE TABLE IF NOT EXISTS and ON CONFLICT DO NOTHING.
--   * Restricts site_content writes to super_admin rows in public.admin_users.
--   * Reloads the PostgREST schema cache at the end.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Helper trigger function for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Role helper functions (reads existing public.admin_users without altering it)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND role = 'super_admin'
  );
$$;

-- 3. Missing table: public.site_content
-- Matches src/types/content.ts and src/services/contentService.ts exactly.
CREATE TABLE IF NOT EXISTS public.site_content (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name text NOT NULL DEFAULT 'Happy Royal' CHECK (char_length(trim(brand_name)) > 0),
  hero_eyebrow text NOT NULL DEFAULT 'Happy Royal',
  hero_title text NOT NULL DEFAULT 'Steadfast Leadership Built for Enduring Value',
  hero_subtitle text NOT NULL DEFAULT 'Happy Royal brings executive stewardship, disciplined operations, and long-term business partnerships together under one house.',
  hero_cta_label text NOT NULL DEFAULT 'Start a Conversation',
  hero_image_url text NOT NULL DEFAULT '',
  about_heading text NOT NULL DEFAULT 'Our House & Mandate',
  about_lead text NOT NULL DEFAULT 'Built on transparent governance, direct leadership accountability, and measured long-term growth.',
  about_body text NOT NULL DEFAULT '',
  about_image_url text NOT NULL DEFAULT '',
  about_pillars jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(about_pillars) = 'array'),
  show_about_section boolean NOT NULL DEFAULT true,
  show_founder_section boolean NOT NULL DEFAULT true,
  show_partners_section boolean NOT NULL DEFAULT true,
  show_team_section boolean NOT NULL DEFAULT true,
  show_contact_section boolean NOT NULL DEFAULT true,
  footer_note text NOT NULL DEFAULT 'Happy Royal. All rights reserved.',
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_content_updated_at ON public.site_content;
CREATE TRIGGER trg_site_content_updated_at
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO anon, authenticated;
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_content TO authenticated;

-- Public read access for website content; super_admin-only writes.
DROP POLICY IF EXISTS "Public can read site content" ON public.site_content;
CREATE POLICY "Public can read site content"
  ON public.site_content FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert site content" ON public.site_content;
DROP POLICY IF EXISTS "Super admins can insert site content" ON public.site_content;
CREATE POLICY "Super admins can insert site content"
  ON public.site_content FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Admins can update site content" ON public.site_content;
DROP POLICY IF EXISTS "Super admins can update site content" ON public.site_content;
CREATE POLICY "Super admins can update site content"
  ON public.site_content FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Admins can delete site content" ON public.site_content;
DROP POLICY IF EXISTS "Super admins can delete site content" ON public.site_content;
CREATE POLICY "Super admins can delete site content"
  ON public.site_content FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- Preserve existing row if already present.
INSERT INTO public.site_content (
  id,
  brand_name,
  hero_eyebrow,
  hero_title,
  hero_subtitle,
  hero_cta_label,
  about_heading,
  about_lead,
  about_body,
  about_pillars,
  footer_note
) VALUES (
  1,
  'Happy Royal',
  'Happy Royal',
  'Steadfast Leadership Built for Enduring Value',
  'Happy Royal brings executive stewardship, disciplined operations, and long-term business partnerships together under one house.',
  'Start a Conversation',
  'Our House & Mandate',
  'Built on transparent governance, direct leadership accountability, and measured long-term growth.',
  'Update this company overview inside the Happy Royal Admin Dashboard with your verified founding story, operating history, and core business mandate.',
  '[
    {"title": "Direct Stewardship", "description": "Leadership stays directly accountable for partner relationships and strategic decisions."},
    {"title": "Measured Execution", "description": "Clear operating discipline focused on durable outcomes over short-term noise."},
    {"title": "Trusted Partnerships", "description": "Long-standing commercial relationships grounded in clarity and mutual respect."}
  ]'::jsonb,
  'Happy Royal. All rights reserved.'
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 4. Ensure remaining Admin Dashboard tables also exist (non-destructive)
-- ============================================================================

-- 4a. public.leadership_profiles (Founder & Business Partners)
CREATE TABLE IF NOT EXISTS public.leadership_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_type text NOT NULL CHECK (profile_type IN ('founder', 'partner')),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) > 0),
  role_title text NOT NULL CHECK (char_length(trim(role_title)) > 0),
  bio text NOT NULL DEFAULT '',
  quote text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leadership_type_order
  ON public.leadership_profiles (profile_type, display_order, created_at);

DROP TRIGGER IF EXISTS trg_leadership_profiles_updated_at ON public.leadership_profiles;
CREATE TRIGGER trg_leadership_profiles_updated_at
  BEFORE UPDATE ON public.leadership_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.leadership_profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.leadership_profiles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.leadership_profiles TO authenticated;

DROP POLICY IF EXISTS "Public can read visible leadership" ON public.leadership_profiles;
CREATE POLICY "Public can read visible leadership"
  ON public.leadership_profiles FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage leadership insert" ON public.leadership_profiles;
CREATE POLICY "Admins manage leadership insert"
  ON public.leadership_profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage leadership update" ON public.leadership_profiles;
CREATE POLICY "Admins manage leadership update"
  ON public.leadership_profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage leadership delete" ON public.leadership_profiles;
CREATE POLICY "Admins manage leadership delete"
  ON public.leadership_profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4b. public.team_members
CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) > 0),
  role_title text NOT NULL CHECK (char_length(trim(role_title)) > 0),
  department text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  linkedin_url text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_team_members_order
  ON public.team_members (display_order, created_at);

DROP TRIGGER IF EXISTS trg_team_members_updated_at ON public.team_members;
CREATE TRIGGER trg_team_members_updated_at
  BEFORE UPDATE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.team_members TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.team_members TO authenticated;

DROP POLICY IF EXISTS "Public can read visible team members" ON public.team_members;
CREATE POLICY "Public can read visible team members"
  ON public.team_members FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage team insert" ON public.team_members;
CREATE POLICY "Admins manage team insert"
  ON public.team_members FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage team update" ON public.team_members;
CREATE POLICY "Admins manage team update"
  ON public.team_members FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage team delete" ON public.team_members;
CREATE POLICY "Admins manage team delete"
  ON public.team_members FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4c. public.contact_info
CREATE TABLE IF NOT EXISTS public.contact_info (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  primary_email text NOT NULL DEFAULT '',
  secondary_email text NOT NULL DEFAULT '',
  primary_phone text NOT NULL DEFAULT '',
  secondary_phone text NOT NULL DEFAULT '',
  whatsapp_number text NOT NULL DEFAULT '',
  office_address text NOT NULL DEFAULT '',
  business_hours text NOT NULL DEFAULT '',
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(social_links) = 'object'),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_contact_info_updated_at ON public.contact_info;
CREATE TRIGGER trg_contact_info_updated_at
  BEFORE UPDATE ON public.contact_info
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.contact_info ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.contact_info TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.contact_info TO authenticated;

DROP POLICY IF EXISTS "Public can read contact info" ON public.contact_info;
CREATE POLICY "Public can read contact info"
  ON public.contact_info FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert contact info" ON public.contact_info;
CREATE POLICY "Admins can insert contact info"
  ON public.contact_info FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update contact info" ON public.contact_info;
CREATE POLICY "Admins can update contact info"
  ON public.contact_info FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete contact info" ON public.contact_info;
CREATE POLICY "Admins can delete contact info"
  ON public.contact_info FOR DELETE
  TO authenticated
  USING (public.is_admin());

INSERT INTO public.contact_info (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- 4d. public.enquiries
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 160),
  email text NOT NULL CHECK (email ~* '^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$'),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 40),
  subject text NOT NULL DEFAULT '' CHECK (char_length(subject) <= 200),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 4000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'resolved')),
  internal_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created
  ON public.enquiries (status, created_at DESC);

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.enquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.enquiries TO authenticated;

DROP POLICY IF EXISTS "Public can submit new enquiries" ON public.enquiries;
CREATE POLICY "Public can submit new enquiries"
  ON public.enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND internal_notes IS NULL
    AND char_length(trim(full_name)) >= 2
    AND char_length(trim(message)) >= 5
  );

DROP POLICY IF EXISTS "Admins can read enquiries" ON public.enquiries;
CREATE POLICY "Admins can read enquiries"
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update enquiries" ON public.enquiries;
CREATE POLICY "Admins can update enquiries"
  ON public.enquiries FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete enquiries" ON public.enquiries;
CREATE POLICY "Admins can delete enquiries"
  ON public.enquiries FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4e. Storage bucket: happy-royal-media (non-destructive)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'happy-royal-media',
  'happy-royal-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view happy-royal-media" ON storage.objects;
CREATE POLICY "Public can view happy-royal-media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'happy-royal-media');

DROP POLICY IF EXISTS "Admins can upload happy-royal-media" ON storage.objects;
CREATE POLICY "Admins can upload happy-royal-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'happy-royal-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update happy-royal-media" ON storage.objects;
CREATE POLICY "Admins can update happy-royal-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'happy-royal-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'happy-royal-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete happy-royal-media" ON storage.objects;
CREATE POLICY "Admins can delete happy-royal-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'happy-royal-media' AND public.is_admin());

-- 5. Reload PostgREST schema cache immediately
NOTIFY pgrst, 'reload schema';

-- 6. Verification queries (optional: run separately after migration)
-- SELECT tablename, rowsecurity
-- FROM pg_tables
-- WHERE schemaname = 'public'
--   AND tablename IN ('admin_users', 'site_content', 'leadership_profiles', 'team_members', 'contact_info', 'enquiries')
-- ORDER BY tablename;
--
-- SELECT user_id, email, role FROM public.admin_users;
