import { useState } from "react";
import { Link } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useConversations, Conversation } from "@/hooks/use-conversations";
import { useRealtimeComms } from "@/hooks/use-realtime-comms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Search, Plus, Mail, MessageCircle, StickyNote, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { NewConversationSheet } from "@/components/comms/NewConversationSheet";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

const priorityColors: Record<string, string> = {
  URGENT: "bg-destructive text-destructive-foreground",
  NORMAL: "bg-secondary text-secondary-foreground",
  LOW: "bg-muted text-muted-foreground",
};

export default function ConversationsPage() {
  const [statusFilter, setStatusFilter] = useState<string>("ACTIVE");
  const [priorityFilter, setPriorityFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);

  useRealtimeComms();

  const { data: conversations, isLoading } = useConversations({
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
  });

  const filtered = (conversations || []).filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.client_name?.toLowerCase().includes(q) ||
      c.pet_name?.toLowerCase().includes(q) ||
      c.destination_country?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout title="Inbox" description="Client conversations and messaging">
      <div className="p-6 space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex gap-2 flex-1 w-full sm:w-auto">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="ARCHIVED">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="URGENT">Urgent</SelectItem>
                <SelectItem value="NORMAL">Normal</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => setSheetOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            New Conversation
          </Button>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-40" />
            <p>No conversations found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((conv) => (
              <Link key={conv.id} to={`/comms/${conv.id}`}>
                <Card className={`hover:bg-accent/50 transition-colors cursor-pointer ${!conv.is_read ? "border-primary/50 bg-primary/5" : ""}`}>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-foreground truncate">{conv.client_name}</span>
                        {conv.pet_name && (
                          <span className="text-sm text-muted-foreground">• {conv.pet_name}</span>
                        )}
                        {!conv.is_read && (
                          <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {conv.destination_country && (
                          <span>{conv.destination_country}</span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(conv.last_message_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <Badge className={priorityColors[conv.priority] || ""} variant="secondary">
                      {conv.priority}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      <NewConversationSheet open={sheetOpen} onOpenChange={setSheetOpen} />
    </AdminLayout>
  );
}
