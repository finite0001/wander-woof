import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useTemplates, useCreateTemplate, useUpdateTemplate, useDeleteTemplate, TEMPLATE_CATEGORIES, MessageTemplate } from "@/hooks/use-templates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Mail, MessageCircle, FileText } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

const PLACEHOLDERS = ["{{client_name}}", "{{pet_name}}", "{{country}}", "{{travel_date}}", "{{submission_id}}"];

interface TemplateFormData {
  title: string;
  content: string;
  category: string;
  channel: string;
}

function TemplateForm({ template, onSave, onCancel }: { template?: MessageTemplate; onSave: (data: TemplateFormData) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(template?.title || "");
  const [content, setContent] = useState(template?.content || "");
  const [category, setCategory] = useState(template?.category || "GENERAL");
  const [channel, setChannel] = useState(template?.channel || "EMAIL");

  return (
    <div className="space-y-4">
      <div>
        <Label>Title</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Template name..." />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {TEMPLATE_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c.replace("_", " ")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
      </div>
      <div>
        <Label>Content</Label>
        <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your template..." className="min-h-[120px]" />
        <div className="flex flex-wrap gap-1 mt-2">
          {PLACEHOLDERS.map((p) => (
            <Badge
              key={p}
              variant="outline"
              className="cursor-pointer text-xs hover:bg-accent"
              onClick={() => setContent((prev) => prev + " " + p)}
            >
              {p}
            </Badge>
          ))}
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave({ title, content, category, channel })} disabled={!title || !content}>
          {template ? "Update" : "Create"}
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function TemplatesPage() {
  const { data: templates, isLoading } = useTemplates();
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();
  const deleteTemplate = useDeleteTemplate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MessageTemplate | undefined>();

  const handleCreate = async (data: TemplateFormData) => {
    try {
      await createTemplate.mutateAsync(data);
      setDialogOpen(false);
      toast({ title: "Template created" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleUpdate = async (data: TemplateFormData) => {
    if (!editing) return;
    try {
      await updateTemplate.mutateAsync({ id: editing.id, ...data });
      setEditing(undefined);
      toast({ title: "Template updated" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTemplate.mutateAsync(id);
      toast({ title: "Template deleted" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  // Group by category
  const grouped = (templates || []).reduce<Record<string, MessageTemplate[]>>((acc, t) => {
    (acc[t.category] = acc[t.category] || []).push(t);
    return acc;
  }, {});

  return (
    <AdminLayout title="Message Templates" description="Reusable templates with dynamic placeholders">
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            Available placeholders: {PLACEHOLDERS.join(", ")}
          </p>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> New Template</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Template</DialogTitle></DialogHeader>
              <TemplateForm onSave={handleCreate} onCancel={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-40" />
            <p>No templates yet. Create your first one!</p>
          </div>
        ) : (
          Object.entries(grouped).map(([category, tpls]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                {category.replace("_", " ")}
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                {tpls.map((tpl) => (
                  <Card key={tpl.id}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium">{tpl.title}</CardTitle>
                        <div className="flex gap-1">
                          <Dialog open={editing?.id === tpl.id} onOpenChange={(open) => !open && setEditing(undefined)}>
                            <DialogTrigger asChild>
                              <Button aria-label="Edit" variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(tpl)}>
                                <Pencil className="h-3 w-3" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader><DialogTitle>Edit Template</DialogTitle></DialogHeader>
                              <TemplateForm template={tpl} onSave={handleUpdate} onCancel={() => setEditing(undefined)} />
                            </DialogContent>
                          </Dialog>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button aria-label="Delete" variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete template?</AlertDialogTitle>
                                <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(tpl.id)}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {tpl.channel === "EMAIL" ? <Mail className="h-3 w-3 mr-1" /> : <MessageCircle className="h-3 w-3 mr-1" />}
                          {tpl.channel}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap line-clamp-3">{tpl.content}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}
