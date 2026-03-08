import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type Campaign = {
  id: string;
  name: string;
  message_content: string;
  channel: string;
  status: string;
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type CampaignRecipient = {
  id: string;
  campaign_id: string;
  submission_id: string | null;
  status: string;
  sent_at: string | null;
};

export function useCampaigns() {
  return useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Campaign[];
    },
  });
}

export function useCampaignRecipients(campaignId: string | undefined) {
  return useQuery({
    queryKey: ["campaign_recipients", campaignId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaign_recipients")
        .select("*")
        .eq("campaign_id", campaignId!);
      if (error) throw error;
      return data as CampaignRecipient[];
    },
    enabled: !!campaignId,
  });
}

export function useCreateCampaign() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: { name: string; message_content: string; channel: string }) => {
      const { data, error } = await supabase
        .from("campaigns")
        .insert({ ...input, created_by: user?.id || null })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["campaigns"] }),
  });
}

export function useUpdateCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Campaign> & { id: string }) => {
      const { data, error } = await supabase.from("campaigns").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["campaigns"] }),
  });
}

export function useAddCampaignRecipients() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ campaignId, submissionIds }: { campaignId: string; submissionIds: string[] }) => {
      const rows = submissionIds.map((sid) => ({
        campaign_id: campaignId,
        submission_id: sid,
        status: "PENDING",
      }));
      const { error } = await supabase.from("campaign_recipients").insert(rows);
      if (error) throw error;

      // Update total_recipients count
      await supabase
        .from("campaigns")
        .update({ total_recipients: submissionIds.length })
        .eq("id", campaignId);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["campaigns"] });
      qc.invalidateQueries({ queryKey: ["campaign_recipients", vars.campaignId] });
    },
  });
}

export function useSendCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (campaignId: string) => {
      // Mark all recipients as SENT (logged mode)
      const { error: recipError } = await supabase
        .from("campaign_recipients")
        .update({ status: "SENT", sent_at: new Date().toISOString() })
        .eq("campaign_id", campaignId)
        .eq("status", "PENDING");
      if (recipError) throw recipError;

      // Get count
      const { count } = await supabase
        .from("campaign_recipients")
        .select("*", { count: "exact", head: true })
        .eq("campaign_id", campaignId)
        .eq("status", "SENT");

      const { error } = await supabase
        .from("campaigns")
        .update({ status: "COMPLETED", sent_count: count || 0 })
        .eq("id", campaignId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["campaigns"] });
      qc.invalidateQueries({ queryKey: ["campaign_recipients"] });
    },
  });
}
