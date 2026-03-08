import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export function useUnreadCount() {
  const { user, isAdmin } = useAuth();
  return useQuery({
    queryKey: ["unread-conversations"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("conversations")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false)
        .eq("status", "ACTIVE");
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user && isAdmin,
    refetchInterval: 30000,
  });
}
