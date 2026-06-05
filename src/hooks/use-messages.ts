import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type Message = {
  id: string;
  conversation_id: string;
  type: string;
  sender_type: string;
  sender_id: string | null;
  content: string;
  is_internal: boolean;
  email_subject: string | null;
  created_at: string;
};

export function useMessages(conversationId: string | undefined) {
  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as Message[];
    },
    enabled: !!conversationId,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: {
      conversation_id: string;
      type: string;
      content: string;
      is_internal?: boolean;
      email_subject?: string;
      sender_type?: string;
    }) => {
      const { data, error } = await supabase
        .from("messages")
        .insert({
          conversation_id: input.conversation_id,
          type: input.type,
          sender_type: input.sender_type || "STAFF",
          sender_id: user?.id || null,
          content: input.content,
          is_internal: input.is_internal || false,
          email_subject: input.email_subject || null,
        })
        .select()
        .single();
      if (error) throw error;

      // Update conversation last_message_at. This can fail silently under RLS
      // (e.g. customers cannot manage conversations) — log it rather than swallow.
      const { error: convError } = await supabase
        .from("conversations")
        .update({ last_message_at: new Date().toISOString(), is_read: true })
        .eq("id", input.conversation_id);

      if (convError) {
        console.error("Failed to update conversation metadata:", convError);
      }

      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["messages", data.conversation_id] });
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}
