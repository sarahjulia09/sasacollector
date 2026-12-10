CREATE TABLE public.monthly_spending_limits (
 user_id uuid NOT NULL,
 month date NOT NULL CHECK (extract(day from month) = 1),
 amount numeric(12,2) NOT NULL CHECK (amount > 0),
 PRIMARY KEY (user_id, month)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.monthly_spending_limits TO authenticated;
GRANT ALL ON public.monthly_spending_limits TO service_role;
ALTER TABLE public.monthly_spending_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read monthly limits" ON public.monthly_spending_limits FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners insert monthly limits" ON public.monthly_spending_limits FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners update monthly limits" ON public.monthly_spending_limits FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners delete monthly limits" ON public.monthly_spending_limits FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);