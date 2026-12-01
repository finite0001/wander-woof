import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Mail, Trash2, Eye, X } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { EmptyState } from "@/components/ui/empty-state";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  practice: string | null;
  subject: string;
  message: string;
  created_at: string;
}

export default function ContactMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMessages(data || []);
    } catch (err) {
      console.error("Failed to load contact messages:", err);
      toast.error("Failed to load contact messages");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("contact_messages")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMessage?.id === id) setSelectedMessage(null);
      toast.success("Message deleted");
    } catch (err) {
      toast.error("Failed to delete message");
    }
  };

  return (
    <AdminLayout
      title="Contact Messages"
      description={`${messages.length} message${messages.length !== 1 ? "s" : ""} received`}
    >
      <div className="p-6">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        ) : messages.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No contact messages"
            description="Messages from the contact form will appear here."
            variant="card"
          />
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <Card key={msg.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-foreground">{msg.name}</span>
                        <Badge variant="outline" className="text-xs">{msg.subject}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{msg.message}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span>{msg.email}</span>
                        {msg.phone && <span>{msg.phone}</span>}
                        <span>{format(new Date(msg.created_at), "MMM d, yyyy 'at' h:mm a")}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button aria-label="View details" variant="ghost" size="sm" onClick={() => setSelectedMessage(msg)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button aria-label="Delete" variant="ghost" size="sm" onClick={() => handleDelete(msg.id)} className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Message from {selectedMessage?.name}</DialogTitle>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedMessage.email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedMessage.phone || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Practice</p>
                  <p className="font-medium">{selectedMessage.practice || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Received</p>
                  <p className="font-medium">{format(new Date(selectedMessage.created_at), "MMM d, yyyy 'at' h:mm a")}</p>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-sm mb-1">Subject</p>
                <p className="font-semibold">{selectedMessage.subject}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm mb-1">Message</p>
                <p className="text-foreground whitespace-pre-wrap">{selectedMessage.message}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
