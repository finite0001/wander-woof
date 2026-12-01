import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useConversation, useUpdateConversation } from "@/hooks/use-conversations";
import { useMessages, useSendMessage, Message } from "@/hooks/use-messages";
import { useTemplates, applyTemplatePlaceholders } from "@/hooks/use-templates";
import { useRealtimeComms } from "@/hooks/use-realtime-comms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Mail, MessageCircle, StickyNote, Send, FileText, Archive, Clock,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toast } from "@/hooks/use-toast";

const channelIcons: Record<string, React.ElementType> = {
  SMS: MessageCircle,
  EMAIL: Mail,
  NOTE: StickyNote,
};

const channelColors: Record<string, string> = {
  SMS: "bg-chart-2/10 text-chart-2 border-chart-2/30",
  EMAIL: "bg-chart-1/10 text-chart-1 border-chart-1/30",
  NOTE: "bg-muted text-muted-foreground border-border",
};

export default function ConversationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: conversation, isLoading: convLoading } = useConversation(id);
  const { data: messages, isLoading: msgsLoading } = useMessages(id);
  const sendMessage = useSendMessage();
  const updateConversation = useUpdateConversation();
  const { data: templates } = useTemplates();

  useRealtimeComms(id);

  const [channel, setChannel] = useState("EMAIL");
  const [content, setContent] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Mark as read
  useEffect(() => {
    if (conversation && !conversation.is_read) {
      updateConversation.mutate({ id: conversation.id, is_read: true });
    }
  }, [conversation?.id]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  const handleSend = async () => {
    if (!content.trim() || !id) return;
    try {
      await sendMessage.mutateAsync({
        conversation_id: id,
        type: channel === "NOTE" ? "NOTE" : channel,
        content: content.trim(),
        is_internal: channel === "NOTE" || isInternal,
        email_subject: channel === "EMAIL" ? emailSubject : undefined,
      });
      setContent("");
      setEmailSubject("");
      toast({ title: "Message sent", description: `${channel} logged successfully` });
    } catch {
      toast({ title: "Error", description: "Failed to send message", variant: "destructive" });
    }
  };

  const applyTemplate = (templateId: string) => {
    const tpl = templates?.find((t) => t.id === templateId);
    if (!tpl || !conversation) return;
    const filled = applyTemplatePlaceholders(tpl.content, {
      client_name: conversation.client_name || "",
      pet_name: conversation.pet_name || "",
      country: conversation.destination_country || "",
      travel_date: conversation.travel_date ? format(new Date(conversation.travel_date), "MMM d, yyyy") : "",
      submission_id: conversation.submission_id || "",
    });
    setContent(filled);
    setChannel(tpl.channel);
  };

  const handleArchive = () => {
    if (!id) return;
    updateConversation.mutate(
      { id, status: conversation?.status === "ARCHIVED" ? "ACTIVE" : "ARCHIVED" },
      { onSuccess: () => toast({ title: "Conversation updated" }) }
    );
  };

  if (convLoading) {
    return (
      <AdminLayout title="Conversation" description="Loading...">
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={`${conversation?.client_name || "Conversation"}`} description={`${conversation?.pet_name || ""} → ${conversation?.destination_country || ""}`}>
      <div className="flex flex-col h-[calc(100vh-12rem)]">
        {/* Header bar */}
        <div className="border-b px-6 py-3 flex items-center justify-between bg-background">
          <div className="flex items-center gap-3">
            <Badge variant="outline">{conversation?.priority}</Badge>
            <Badge variant="secondary">{conversation?.status}</Badge>
            {conversation?.submission_id && (
              <Button variant="link" size="sm" className="gap-1 text-xs p-0 h-auto" asChild>
                <a href={`/unified?id=${conversation.submission_id}`}>
                  View Submission →
                </a>
              </Button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={handleArchive} className="gap-2">
            <Archive className="h-4 w-4" />
            {conversation?.status === "ARCHIVED" ? "Reactivate" : "Archive"}
          </Button>
        </div>

        {/* Message timeline */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {msgsLoading ? (
            <div className="flex justify-center py-12"><LoadingSpinner /></div>
          ) : messages?.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">No messages yet. Start the conversation below.</div>
          ) : (
            messages?.map((msg) => {
              const Icon = channelIcons[msg.type] || Mail;
              const colorClass = channelColors[msg.type] || "";
              return (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_type === "STAFF" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[70%] rounded-lg border p-3 ${msg.sender_type === "STAFF" ? "bg-primary/5 border-primary/20" : "bg-card border-border"} ${msg.is_internal ? "border-dashed opacity-80" : ""}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className={`text-xs px-1.5 py-0 ${colorClass}`}>
                        <Icon className="h-3 w-3 mr-1" />
                        {msg.type}
                      </Badge>
                      {msg.is_internal && <Badge variant="secondary" className="text-xs">Internal</Badge>}
                      <span className="text-xs text-muted-foreground ml-auto">
                        {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    {msg.email_subject && (
                      <p className="text-xs font-medium text-muted-foreground mb-1">Subject: {msg.email_subject}</p>
                    )}
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Reply composer */}
        <div className="border-t bg-background p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Tabs value={channel} onValueChange={setChannel} className="flex-1">
              <TabsList className="h-8">
                <TabsTrigger value="EMAIL" className="text-xs gap-1 h-7">
                  <Mail className="h-3 w-3" /> Email
                </TabsTrigger>
                <TabsTrigger value="SMS" className="text-xs gap-1 h-7">
                  <MessageCircle className="h-3 w-3" /> SMS
                </TabsTrigger>
                <TabsTrigger value="NOTE" className="text-xs gap-1 h-7">
                  <StickyNote className="h-3 w-3" /> Note
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1 text-xs">
                  <FileText className="h-3 w-3" /> Template
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-2" align="end">
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {templates?.length === 0 && (
                    <p className="text-xs text-muted-foreground p-2">No templates yet</p>
                  )}
                  {templates?.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => applyTemplate(t.id)}
                      className="w-full text-left p-2 rounded hover:bg-accent text-sm"
                    >
                      <span className="font-medium">{t.title}</span>
                      <span className="block text-xs text-muted-foreground truncate">{t.content.slice(0, 60)}...</span>
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {channel === "EMAIL" && (
            <Input
              placeholder="Email subject..."
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              className="text-sm"
            />
          )}

          <div className="flex gap-2">
            <Textarea
              placeholder={channel === "NOTE" ? "Internal note..." : `Compose ${channel.toLowerCase()}...`}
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
          {channel === "SMS" && (
            <p className="text-xs text-muted-foreground">{content.length}/160 characters (logged only)</p>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
