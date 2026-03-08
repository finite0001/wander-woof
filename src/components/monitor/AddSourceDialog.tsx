import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const sourceSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title too long"),
  url: z.string().trim().url("Must be a valid URL").max(500, "URL too long"),
  country: z.string().trim().min(1, "Country is required").max(100, "Country name too long"),
  source_type: z.enum(["official", "embassy", "airline", "other"]),
});

type SourceFormData = z.infer<typeof sourceSchema>;

const COUNTRIES = [
  "Australia", "Austria", "Belgium", "Canada", "China", "Costa Rica",
  "Denmark", "Finland", "France", "Germany", "Greece", "Hong Kong",
  "Ireland", "Israel", "Italy", "Japan", "Mexico", "Netherlands",
  "New Zealand", "Norway", "Philippines", "Portugal", "Singapore",
  "South Africa", "South Korea", "Spain", "Sweden", "Switzerland",
  "Taiwan", "Thailand", "United Arab Emirates", "United Kingdom",
  "United States"
];

const SOURCE_TYPES = [
  { value: "official", label: "Official Government" },
  { value: "embassy", label: "Embassy" },
  { value: "airline", label: "Airline" },
  { value: "other", label: "Other" },
];

export function AddSourceDialog() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<SourceFormData>>({
    source_type: "official",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addMutation = useMutation({
    mutationFn: async (data: SourceFormData) => {
      const { error } = await supabase
        .from("regulation_sources")
        .insert({
          title: data.title,
          url: data.url,
          country: data.country,
          source_type: data.source_type,
          is_active: true,
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["regulation-sources"] });
      toast({ title: "Source Added", description: "New regulation source has been added." });
      setOpen(false);
      setFormData({ source_type: "official" });
      setErrors({});
    },
    onError: (error) => {
      toast({
        title: "Failed to Add Source",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = sourceSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }
    
    setErrors({});
    addMutation.mutate(result.data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Source
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Regulation Source</DialogTitle>
          <DialogDescription>
            Add a new website to monitor for pet travel regulation changes.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="e.g., USDA Pet Travel Requirements"
              value={formData.title || ""}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://..."
              value={formData.url || ""}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            />
            {errors.url && <p className="text-sm text-destructive">{errors.url}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Select
              value={formData.country}
              onValueChange={(value) => setFormData({ ...formData, country: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a country" />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((country) => (
                  <SelectItem key={country} value={country}>
                    {country}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.country && <p className="text-sm text-destructive">{errors.country}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="source_type">Source Type</Label>
            <Select
              value={formData.source_type}
              onValueChange={(value) => setFormData({ ...formData, source_type: value as SourceFormData["source_type"] })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SOURCE_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addMutation.isPending}>
              {addMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add Source
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
