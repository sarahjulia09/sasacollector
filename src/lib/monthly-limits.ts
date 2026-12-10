import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
export function monthlyLimitsOptions(userId: string) {
  return queryOptions({
    queryKey: ["monthly-limits", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("monthly_spending_limits").select("month, amount").eq("user_id", userId);
      if (error) throw error;
      return data ?? [];
    },
  });
}
