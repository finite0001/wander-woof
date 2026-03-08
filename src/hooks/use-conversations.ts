import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type Conversation = {
  id: string;
  submission_id: string | null;
  client_id: string;
  assigned_to_id: string | null;
  status: string;
  is_read: boolean;
  priority: string;
  last_message_at: string;
  created_at: string;
  updated_at: string;
  // joined fields
  client_name?: string;
  client_email?: string;
  pet_name?: string;
  destination_country?: string;
};

export function useConversations(filters?: { status?: string; priority?: string }) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["conversations", filters],
    queryFn: async () => {
      let query = supabase
        .from("conversations")
        .select("*")
        .order("last_message_at", { ascending: false });

      if (filters?.status) query = query.eq("status", filters.status);
      if (filters?.priority) query = query.eq("priority", filters.priority);

      const { data, error } = await query;
      if (error) throw error;

      // Enrich with submission data
      const submissionIds = data
        .map((c: any) => c.submission_id)
        .filter(Boolean);
      
      let submissions: any[] = [];
      if (submissionIds.length > 0) {
        const { data: subs } = await supabase
          .from("submissions")
          .select("id, owner_name, owner_email, pet_name, destination_country")
          .in("id", submissionIds);
        submissions = subs || [];
      }

      const subMap = new Map(submissions.map((s: any) => [s.id, s]));

      return data.map((c: any) => {
        const sub = subMap.get(c.submission_id);
        return {
          ...c,
          client_name: sub?.owner_name || "Unknown",
          client_email: sub?.owner_email || "",
          pet_name: sub?.pet_name || "",
          destination_country: sub?.destination_country || "",
        } as Conversation;
      });
    },
    enabled: !!user,
  });
}

export function useConversation(id: string | undefined) {
  return useQuery({
    queryKey: ["conversation", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;

      let sub = null;
      if (data.submission_id) {
        const { data: s } = await supabase
          .from("submissions")
          .select("id, owner_name, owner_email, pet_name, destination_country, travel_date")
          .eq("id", data.submission_id)
          .single();
        sub = s;
      }

      return {
        ...data,
        client_name: sub?.owner_name || "Unknown",
        client_email: sub?.owner_email || "",
        pet_name: sub?.pet_name || "",
        destination_country: sub?.destination_country || "",
        travel_date: sub?.travel_date || null,
      } as Conversation & { travel_date?: string };
    },
    enabled: !!id,
  });
}

export function useCreateConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { submission_id: string; client_id: string; priority?: string }) => {
      const { data, error } = await supabase
        .from("conversations")
        .insert({
          submission_id: input.submission_id,
          client_id: input.client_id,
          priority: input.priority || "NORMAL",
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["conversations"] }),
  });
}

export function useUpdateConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; status?: string; is_read?: boolean; priority?: string; assigned_to_id?: string | null }) => {
      const { data, error } = await supabase
        .from("conversations")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
      qc.invalidateQueries({ queryKey: ["conversation", vars.id] });
    },
  });
}
