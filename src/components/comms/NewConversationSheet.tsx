import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCreateConversation } from "@/hooks/use-conversations";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Search } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function NewConversationSheet({ open, onOpenChange }: Props) {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [priority, setPriority] = useState("NORMAL");
  const createConversation = useCreateConversation();

  const handleSearch = async () => {
    if (!search.trim()) return;
    setLoading(true);
    const { data } = await supabase
      .from("submissions")
      .select("id, owner_name, owner_email, owner_user_id, pet_name, destination_country")
      .or(`owner_name.ilike.%${search}%,pet_name.ilike.%${search}%,owner_email.ilike.%${search}%`)
      .limit(20);
    setSubmissions(data || []);
    setLoading(false);
  };

  const handleCreate = async () => {
    if (!selectedSubmission) return;
    try {
      await createConversation.mutateAsync({
        submission_id: selectedSubmission.id,
        client_id: selectedSubmission.owner_user_id,
        priority,
      });
      toast({ title: "Conversation created" });
      onOpenChange(false);
      setSelectedSubmission(null);
      setSearch("");
      setSubmissions([]);
    } catch {
      toast({ title: "Error creating conversation", variant: "destructive" });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[500px]">
        <SheetHeader>
          <SheetTitle>New Conversation</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 mt-6">
          <div>
            <Label>Search Submissions</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Name, pet, or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
              </div>
              <Button variant="outline" onClick={handleSearch}>Search</Button>
            </div>
          </div>

          {loading && <LoadingSpinner />}

          <div className="space-y-1 max-h-60 overflow-y-auto">
            {submissions.map((s) => (
              <button
                key={s.id}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selectedSubmission?.id === s.id ? "border-primary bg-primary/5" : "border-border hover:bg-accent"
                }`}
                onClick={() => setSelectedSubmission(s)}
              >
                <span className="font-medium text-sm">{s.owner_name}</span>
                <span className="text-xs text-muted-foreground block">{s.pet_name} → {s.destination_country}</span>
              </button>
            ))}
          </div>

          {selectedSubmission && (
            <div className="space-y-3 pt-2 border-t">
              <div>
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="URGENT">Urgent</SelectItem>
                    <SelectItem value="NORMAL">Normal</SelectItem>
                    <SelectItem value="LOW">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreate} className="w-full" disabled={createConversation.isPending}>
                Create Conversation
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
