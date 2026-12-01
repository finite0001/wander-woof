import { useState, useRef, useEffect } from "react";
import { useMessages, useSendMessage, Message } from "@/hooks/use-messages";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, MessageSquare, Mail, StickyNote } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

const channelIcons: Record<string, React.ElementType> = {
  SMS: MessageSquare,
  EMAIL: Mail,
  NOTE: StickyNote,
};

export function ClientMessageThread({ submissionId }: { submissionId: string }) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Find conversation for this submission
  const { data: conversation } = useQuery({
    queryKey: ["client-conversation", submissionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("submission_id", submissionId)
        .eq("client_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!submissionId,
  });

  const { data: messages } = useMessages(conversation?.id);
  const sendMessage = useSendMessage();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  const handleSend = async () => {
    if (!content.trim() || !conversation) return;
    try {
      await sendMessage.mutateAsync({
        conversation_id: conversation.id,
        type: "EMAIL",
        content: content.trim(),
        sender_type: "CLIENT",
      });
      setContent("");
      toast.success("Message sent");
    } catch {
      toast.error("Failed to send message");
    }
  };

  if (!conversation) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No messages yet. The Wanderwoof team will reach out if needed.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          Messages
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-h-80 overflow-y-auto space-y-3 mb-4">
          {messages?.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No messages yet.</p>
          ) : (
            messages?.map((msg) => {
              const Icon = channelIcons[msg.type] || Mail;
              return (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_type === "CLIENT" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[80%] rounded-lg border p-3 ${
                    msg.sender_type === "CLIENT"
                      ? "bg-primary/5 border-primary/20"
                      : "bg-card border-border"
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs px-1.5 py-0">
                        <Icon className="h-3 w-3 mr-1" />
                        {msg.sender_type === "CLIENT" ? "You" : "Wanderwoof"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    {msg.email_subject && (
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        Subject: {msg.email_subject}
                      </p>
                    )}
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2">
          <Textarea
            placeholder="Type a message..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[60px] flex-1 text-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSend();
            }}
          />
          <Button aria-label="Send message"
            onClick={handleSend}
            disabled={!content.trim() || sendMessage.isPending}
            className="self-end"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
