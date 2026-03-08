import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useCampaigns, useCreateCampaign, useUpdateCampaign, useSendCampaign, useAddCampaignRecipients, Campaign } from "@/hooks/use-campaigns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Send, Mail, MessageCircle, Users, Megaphone } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { supabase } from "@/integrations/supabase/client";
import { Checkbox } from "@/components/ui/checkbox";

const statusColors: Record<string, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  SCHEDULED: "bg-chart-4/10 text-chart-4",
  SENDING: "bg-chart-1/10 text-chart-1",
  COMPLETED: "bg-chart-2/10 text-chart-2",
};

function CampaignForm({ onSave, onCancel }: { onSave: (data: any) => void; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [channel, setChannel] = useState("EMAIL");

  return (
    <div className="space-y-4">
      <div><Label>Campaign Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div>
        <Label>Channel</Label>
        <Select value={channel} onValueChange={setChannel}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="EMAIL">Email</SelectItem>
            <SelectItem value="SMS">SMS</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Message Content</Label><Textarea value={messageContent} onChange={(e) => setMessageContent(e.target.value)} className="min-h-[120px]" placeholder="Use {{client_name}}, {{pet_name}}, {{country}}..." /></div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave({ name, message_content: messageContent, channel })} disabled={!name || !messageContent}>Create</Button>
      </DialogFooter>
    </div>
  );
}

function RecipientSelector({ campaignId, onDone }: { campaignId: string; onDone: () => void }) {
  const [countryFilter, setCountryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const addRecipients = useAddCampaignRecipients();

  const fetchSubmissions = async () => {
    setLoading(true);
    let query = supabase.from("submissions").select("id, owner_name, owner_email, pet_name, destination_country, status");
    if (countryFilter) query = query.eq("destination_country", countryFilter);
    if (statusFilter) query = query.eq("status", statusFilter);
    const { data } = await query;
    setSubmissions(data || []);
    setLoading(false);
  };

  const handleAdd = async () => {
    if (selected.size === 0) return;
    try {
      await addRecipients.mutateAsync({ campaignId, submissionIds: Array.from(selected) });
      toast({ title: `${selected.size} recipients added` });
      onDone();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input placeholder="Country filter..." value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="in_review">In Review</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={fetchSubmissions} variant="outline">Search</Button>
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="max-h-60 overflow-y-auto space-y-1">
          {submissions.map((s) => (
            <div key={s.id} className="flex items-center gap-2 p-2 rounded hover:bg-accent">
              <Checkbox
                checked={selected.has(s.id)}
                onCheckedChange={(v) => {
                  const next = new Set(selected);
                  v ? next.add(s.id) : next.delete(s.id);
                  setSelected(next);
                }}
              />
              <span className="text-sm flex-1">{s.owner_name} — {s.pet_name} → {s.destination_country}</span>
              <Badge variant="secondary" className="text-xs">{s.status}</Badge>
            </div>
          ))}
          {submissions.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Click Search to find submissions</p>}
        </div>
      )}
      <DialogFooter>
        <Button onClick={handleAdd} disabled={selected.size === 0}>
          Add {selected.size} Recipients
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function CampaignsPage() {
  const { data: campaigns, isLoading } = useCampaigns();
  const createCampaign = useCreateCampaign();
  const sendCampaign = useSendCampaign();
  const [createOpen, setCreateOpen] = useState(false);
  const [recipientCampaignId, setRecipientCampaignId] = useState<string | null>(null);

  const handleCreate = async (data: any) => {
    try {
      await createCampaign.mutateAsync(data);
      setCreateOpen(false);
      toast({ title: "Campaign created" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleSend = async (id: string) => {
    try {
      await sendCampaign.mutateAsync(id);
      toast({ title: "Campaign sent (logged)" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  return (
    <AdminLayout title="Campaigns" description="Bulk messaging to client groups">
      <div className="p-6 space-y-4">
        <div className="flex justify-end">
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> New Campaign</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Campaign</DialogTitle></DialogHeader>
              <CampaignForm onSave={handleCreate} onCancel={() => setCreateOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : campaigns?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Megaphone className="h-12 w-12 mx-auto mb-3 opacity-40" />
            <p>No campaigns yet</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {campaigns?.map((c) => (
              <Card key={c.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">{c.name}</CardTitle>
                    <Badge className={statusColors[c.status]} variant="secondary">{c.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {c.channel === "EMAIL" ? <Mail className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
                    <span>{c.channel}</span>
                    <span className="flex items-center gap-1 ml-auto">
                      <Users className="h-4 w-4" /> {c.total_recipients} recipients
                    </span>
                  </div>
                  {c.status === "COMPLETED" && (
                    <div className="text-xs text-muted-foreground">
                      Sent: {c.sent_count} | Failed: {c.failed_count}
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-2">{c.message_content}</p>
                  {c.status === "DRAFT" && (
                    <div className="flex gap-2">
                      <Dialog open={recipientCampaignId === c.id} onOpenChange={(o) => !o && setRecipientCampaignId(null)}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setRecipientCampaignId(c.id)} className="gap-1">
                            <Users className="h-3 w-3" /> Add Recipients
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader><DialogTitle>Select Recipients</DialogTitle></DialogHeader>
                          <RecipientSelector campaignId={c.id} onDone={() => setRecipientCampaignId(null)} />
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" className="gap-1" disabled={c.total_recipients === 0}>
                            <Send className="h-3 w-3" /> Send Campaign
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Send campaign?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will log {c.total_recipients} messages. Messages are recorded but not sent externally.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleSend(c.id)}>Send</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
