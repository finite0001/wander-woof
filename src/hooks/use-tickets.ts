import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Ticket = {
  id: string;
  submission_id: string | null;
  status: string;
  ticket_type: string;
  client_name: string;
  client_email: string;
  pet_name: string;
  destination_country: string | null;
  travel_date: string | null;
  assigned_to_id: string | null;
  priority: string;
  notes: string | null;
  dvm_review_needed: boolean;
  created_at: string;
  updated_at: string;
};

export const TICKET_STATUSES = ["OPEN", "IN_REVIEW", "READY", "CLOSED"] as const;
export const TICKET_TYPES = ["HEALTH_CERT", "DOCUMENT_ISSUE", "COMPLIANCE", "GENERAL"] as const;

export function useTickets(status?: string) {
  return useQuery({
    queryKey: ["tickets", status],
    queryFn: async () => {
      let query = supabase.from("tickets").select("*").order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      const { data, error } = await query;
      if (error) throw error;
      return data as Ticket[];
    },
  });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<Ticket, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase.from("tickets").insert(input).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tickets"] }),
  });
}

export function useUpdateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Ticket> & { id: string }) => {
      const { data, error } = await supabase.from("tickets").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tickets"] }),
  });
}

export function useDeleteTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tickets").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tickets"] }),
  });
}
