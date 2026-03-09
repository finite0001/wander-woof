import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useTickets, useCreateTicket, useUpdateTicket, useDeleteTicket, TICKET_STATUSES, TICKET_TYPES, Ticket } from "@/hooks/use-tickets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Ticket as TicketIcon, Stethoscope, FileWarning, ShieldCheck, HelpCircle, Clock, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { supabase } from "@/integrations/supabase/client";

const typeIcons: Record<string, React.ElementType> = {
  HEALTH_CERT: Stethoscope,
  DOCUMENT_ISSUE: FileWarning,
  COMPLIANCE: ShieldCheck,
  GENERAL: HelpCircle,
};

const statusColors: Record<string, string> = {
  OPEN: "bg-chart-4/10 text-chart-4",
  IN_REVIEW: "bg-chart-1/10 text-chart-1",
  READY: "bg-chart-2/10 text-chart-2",
  CLOSED: "bg-muted text-muted-foreground",
};

const priorityColors: Record<string, string> = {
  URGENT: "bg-destructive/10 text-destructive",
  NORMAL: "bg-secondary text-secondary-foreground",
  LOW: "bg-muted text-muted-foreground",
};

interface TicketFormData {
  client_name: string;
  client_email: string;
  pet_name: string;
  ticket_type: string;
  priority: string;
  destination_country: string | null;
  notes: string;
  dvm_review_needed: boolean;
  submission_id: string | null;
  status: string;
  travel_date: string | null;
  assigned_to_id: string | null;
}

interface SubmissionOption {
  id: string;
  owner_name: string;
  owner_email: string;
  pet_name: string;
  destination_country: string;
  travel_date: string;
}

function TicketForm({ onSave, onCancel }: { onSave: (data: TicketFormData) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    client_name: "",
    client_email: "",
    pet_name: "",
    ticket_type: "GENERAL",
    priority: "NORMAL",
    destination_country: "",
    notes: "",
    dvm_review_needed: false,
    submission_id: "",
  });

  const [submissions, setSubmissions] = useState<SubmissionOption[]>([]);

  // Fetch submissions for auto-populate
  useEffect(() => {
    supabase.from("submissions").select("id, owner_name, owner_email, pet_name, destination_country, travel_date").then(({ data }) => {
      if (data) setSubmissions(data);
    });
  }, []);

  const handleSubmissionSelect = (subId: string) => {
    const sub = submissions.find((s) => s.id === subId);
    if (sub) {
      setForm((prev) => ({
        ...prev,
        submission_id: subId,
        client_name: sub.owner_name || prev.client_name,
        client_email: sub.owner_email || prev.client_email,
        pet_name: sub.pet_name || prev.pet_name,
        destination_country: sub.destination_country || prev.destination_country,
      }));
    }
  };

  const set = (k: keyof typeof form, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div className="space-y-4">
      {submissions.length > 0 && (
        <div>
          <Label>Link to Submission (auto-fills fields)</Label>
          <Select value={form.submission_id} onValueChange={handleSubmissionSelect}>
            <SelectTrigger><SelectValue placeholder="Select a submission..." /></SelectTrigger>
            <SelectContent>
              {submissions.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.owner_name} — {s.pet_name} → {s.destination_country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Client Name</Label><Input value={form.client_name} onChange={(e) => set("client_name", e.target.value)} /></div>
        <div><Label>Client Email</Label><Input value={form.client_email} onChange={(e) => set("client_email", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Pet Name</Label><Input value={form.pet_name} onChange={(e) => set("pet_name", e.target.value)} /></div>
        <div><Label>Country</Label><Input value={form.destination_country} onChange={(e) => set("destination_country", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Type</Label>
          <Select value={form.ticket_type} onValueChange={(v) => set("ticket_type", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {TICKET_TYPES.map((t) => <SelectItem key={t} value={t}>{t.replace("_", " ")}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Priority</Label>
          <Select value={form.priority} onValueChange={(v) => set("priority", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="URGENT">Urgent</SelectItem>
              <SelectItem value="NORMAL">Normal</SelectItem>
              <SelectItem value="LOW">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} /></div>
      <div className="flex items-center gap-2">
        <Checkbox checked={form.dvm_review_needed} onCheckedChange={(v) => set("dvm_review_needed", !!v)} id="dvm" />
        <Label htmlFor="dvm">DVM Review Needed</Label>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave({ ...form, status: "OPEN", submission_id: form.submission_id || null, destination_country: form.destination_country || null, travel_date: null, assigned_to_id: null })} disabled={!form.client_name || !form.client_email}>
          Create Ticket
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function TicketsPage() {
  const [activeTab, setActiveTab] = useState("OPEN");
  const { data: tickets, isLoading } = useTickets(activeTab);
  const createTicket = useCreateTicket();
  const updateTicket = useUpdateTicket();
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCreate = async (data: TicketFormData) => {
    try {
      await createTicket.mutateAsync(data);
      setDialogOpen(false);
      toast({ title: "Ticket created" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateTicket.mutateAsync({ id, status: newStatus });
      toast({ title: `Ticket moved to ${newStatus.replace("_", " ")}` });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const nextStatus: Record<string, string> = {
    OPEN: "IN_REVIEW",
    IN_REVIEW: "READY",
    READY: "CLOSED",
  };

  return (
    <AdminLayout title="Tickets" description="Task queue for intake processing">
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              {TICKET_STATUSES.map((s) => (
                <TabsTrigger key={s} value={s} className="text-xs">{s.replace("_", " ")}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> New Ticket</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Create Ticket</DialogTitle></DialogHeader>
              <TicketForm onSave={handleCreate} onCancel={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : tickets?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <TicketIcon className="h-12 w-12 mx-auto mb-3 opacity-40" />
            <p>No {activeTab.replace("_", " ").toLowerCase()} tickets</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tickets?.map((ticket) => {
              const TypeIcon = typeIcons[ticket.ticket_type] || HelpCircle;
              const next = nextStatus[ticket.status];
              return (
                <Card key={ticket.id}>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                      <TypeIcon className="h-5 w-5 text-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium truncate">{ticket.client_name}</span>
                        {ticket.pet_name && <span className="text-sm text-muted-foreground">• {ticket.pet_name}</span>}
                        {ticket.dvm_review_needed && <Badge variant="outline" className="text-xs bg-chart-5/10 text-chart-5">DVM</Badge>}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{ticket.ticket_type.replace("_", " ")}</span>
                        {ticket.destination_country && <span>• {ticket.destination_country}</span>}
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true })}</span>
                      </div>
                    </div>
                    <Badge className={priorityColors[ticket.priority]} variant="secondary">{ticket.priority}</Badge>
                    {next && (
                      <Button variant="outline" size="sm" onClick={() => handleStatusChange(ticket.id, next)} className="gap-1 text-xs">
                        {next.replace("_", " ")} <ChevronRight className="h-3 w-3" />
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
