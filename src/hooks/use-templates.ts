import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type MessageTemplate = {
  id: string;
  title: string;
  content: string;
  category: string;
  channel: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export const TEMPLATE_CATEGORIES = [
  "DOCUMENT_REQUEST",
  "STATUS_UPDATE",
  "COMPLIANCE",
  "FOLLOW_UP",
  "GENERAL",
] as const;

export function useTemplates(category?: string) {
  return useQuery({
    queryKey: ["message_templates", category],
    queryFn: async () => {
      let query = supabase.from("message_templates").select("*").order("category").order("title");
      if (category) query = query.eq("category", category);
      const { data, error } = await query;
      if (error) throw error;
      return data as MessageTemplate[];
    },
  });
}

export function useCreateTemplate() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: { title: string; content: string; category: string; channel: string }) => {
      const { data, error } = await supabase
        .from("message_templates")
        .insert({ ...input, created_by: user?.id || null })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["message_templates"] }),
  });
}

export function useUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; title?: string; content?: string; category?: string; channel?: string }) => {
      const { data, error } = await supabase
        .from("message_templates")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["message_templates"] }),
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("message_templates").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["message_templates"] }),
  });
}

export function applyTemplatePlaceholders(
  content: string,
  vars: Record<string, string>
): string {
  return content.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] || `{{${key}}}`);
}
