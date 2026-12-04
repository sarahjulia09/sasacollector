ALTER TABLE public.expenses ADD COLUMN received_at TIMESTAMPTZ;

COMMENT ON COLUMN public.expenses.received_at IS 'Manual receipt confirmation; paid final shipping alone means A caminho, never Em casa.';