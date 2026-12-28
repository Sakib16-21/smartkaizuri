-- ==============================================================================
-- Migration 0013: Online Holding Tax & Receipt System
-- Supports public lookup by holding number (via rate-limited server endpoint),
-- year-by-year assessments, bKash Tokenized Checkout payments, offline cash/bank
-- office payments, and printable receipts.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.holding_tax_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holding_number TEXT NOT NULL UNIQUE,
  owner_name_bn TEXT NOT NULL,
  father_or_husband_bn TEXT,
  phone TEXT,
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  village_bn TEXT,
  holding_type TEXT NOT NULL DEFAULT 'RESIDENTIAL' CHECK (
    holding_type IN ('RESIDENTIAL', 'COMMERCIAL', 'MIXED', 'INSTITUTIONAL', 'OTHER')
  ),
  annual_tax_bdt NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (annual_tax_bdt >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_placeholder BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.holding_tax_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holding_id UUID NOT NULL REFERENCES public.holding_tax_accounts(id) ON DELETE CASCADE,
  fiscal_year TEXT NOT NULL,
  assessed_amount_bdt NUMERIC(12, 2) NOT NULL CHECK (assessed_amount_bdt >= 0),
  surcharge_bdt NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (surcharge_bdt >= 0),
  paid_amount_bdt NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (paid_amount_bdt >= 0),
  status TEXT NOT NULL DEFAULT 'DUE' CHECK (
    status IN ('DUE', 'PARTIAL', 'PAID', 'EXEMPT')
  ),
  due_date DATE,
  receipt_number TEXT,
  paid_at TIMESTAMPTZ,
  payment_method TEXT CHECK (
    payment_method IS NULL OR payment_method IN ('BKASH', 'CASH', 'BANK', 'OTHER')
  ),
  note_bn TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_holding_tax_assessment_year UNIQUE (holding_id, fiscal_year)
);

CREATE TABLE IF NOT EXISTS public.holding_tax_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holding_id UUID NOT NULL REFERENCES public.holding_tax_accounts(id) ON DELETE CASCADE,
  assessment_id UUID NOT NULL REFERENCES public.holding_tax_assessments(id) ON DELETE CASCADE,
  amount_bdt NUMERIC(12, 2) NOT NULL CHECK (amount_bdt > 0),
  payment_method TEXT NOT NULL CHECK (
    payment_method IN ('BKASH', 'CASH', 'BANK', 'OTHER')
  ),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (
    status IN ('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED')
  ),
  gateway_payment_id TEXT UNIQUE,
  gateway_trx_id TEXT,
  receipt_number TEXT UNIQUE,
  payer_phone TEXT,
  paid_at TIMESTAMPTZ,
  raw_gateway_meta JSONB,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_holding_tax_accounts_updated_at
  BEFORE UPDATE ON public.holding_tax_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_holding_tax_assessments_updated_at
  BEFORE UPDATE ON public.holding_tax_assessments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_holding_tax_payments_updated_at
  BEFORE UPDATE ON public.holding_tax_payments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_holding_tax_accounts_number
  ON public.holding_tax_accounts(holding_number);
CREATE INDEX IF NOT EXISTS idx_holding_tax_accounts_ward
  ON public.holding_tax_accounts(ward_id);
CREATE INDEX IF NOT EXISTS idx_holding_tax_assessments_holding
  ON public.holding_tax_assessments(holding_id, fiscal_year DESC);
CREATE INDEX IF NOT EXISTS idx_holding_tax_payments_assessment
  ON public.holding_tax_payments(assessment_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_holding_tax_payments_status
  ON public.holding_tax_payments(status, created_at DESC);

ALTER TABLE public.holding_tax_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holding_tax_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holding_tax_payments ENABLE ROW LEVEL SECURITY;

-- Zero direct anon access: public lookups strictly go through rate-limited server API
-- which returns privacy-masked owner info and omits private phone/gateway metadata.
REVOKE ALL ON TABLE public.holding_tax_accounts FROM anon;
REVOKE ALL ON TABLE public.holding_tax_assessments FROM anon;
REVOKE ALL ON TABLE public.holding_tax_payments FROM anon;

GRANT SELECT, INSERT, UPDATE ON TABLE public.holding_tax_accounts TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.holding_tax_assessments TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.holding_tax_payments TO authenticated;

GRANT ALL PRIVILEGES ON TABLE public.holding_tax_accounts TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.holding_tax_assessments TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.holding_tax_payments TO service_role;

CREATE POLICY "holding_tax_accounts_staff_all" ON public.holding_tax_accounts
  FOR ALL TO authenticated
  USING (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  );

CREATE POLICY "holding_tax_assessments_staff_all" ON public.holding_tax_assessments
  FOR ALL TO authenticated
  USING (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  );

CREATE POLICY "holding_tax_payments_staff_all" ON public.holding_tax_payments
  FOR ALL TO authenticated
  USING (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  )
  WITH CHECK (
    public.is_super_admin()
    OR public.current_role_code() IN ('CHAIRMAN', 'SECRETARY')
  );
