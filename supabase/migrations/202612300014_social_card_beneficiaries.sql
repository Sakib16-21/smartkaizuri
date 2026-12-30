-- ==============================================================================
-- Migration 0014: Ward-wise Social Safety Net Card Beneficiaries
-- Stores verified lists of recipients for all 9 government cards/programs,
-- organized ward-by-ward. Private contact phone is NEVER exposed publicly.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.social_card_beneficiaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_type TEXT NOT NULL CHECK (
    card_type IN (
      'FAMILY_CARD_2026',
      'TCB',
      'OLD_AGE',
      'WIDOW',
      'DISABILITY',
      'MATERNITY',
      'VGD_VWB',
      'VGF',
      'FARMER'
    )
  ),
  ward_id UUID NOT NULL REFERENCES public.wards(id) ON DELETE RESTRICT,
  beneficiary_name_bn TEXT NOT NULL,
  guardian_name_bn TEXT,
  village_bn TEXT,
  card_number TEXT,
  private_phone TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (
    status IN ('ACTIVE', 'PENDING', 'SUSPENDED')
  ),
  issued_at DATE,
  note_bn TEXT,
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_social_card_beneficiaries_updated_at
  BEFORE UPDATE ON public.social_card_beneficiaries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_social_card_ben_card_ward
  ON public.social_card_beneficiaries(card_type, ward_id, status);
CREATE INDEX IF NOT EXISTS idx_social_card_ben_ward
  ON public.social_card_beneficiaries(ward_id, status);
CREATE INDEX IF NOT EXISTS idx_social_card_ben_public
  ON public.social_card_beneficiaries(is_public, status);

ALTER TABLE public.social_card_beneficiaries ENABLE ROW LEVEL SECURITY;

-- Zero direct anon access: public portal reads strictly through sanitized server helper
-- that selects ONLY public columns (never private_phone) for is_public=true AND status='ACTIVE'.
REVOKE ALL ON TABLE public.social_card_beneficiaries FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.social_card_beneficiaries TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.social_card_beneficiaries TO service_role;

CREATE POLICY "social_card_beneficiaries_staff_all" ON public.social_card_beneficiaries
  FOR ALL TO authenticated
  USING (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  );
