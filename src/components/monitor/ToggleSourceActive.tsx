import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

type ToggleSourceActiveProps = {
  sourceId: string;
  isActive: boolean;
};

export function ToggleSourceActive({ sourceId, isActive }: ToggleSourceActiveProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const toggleMutation = useMutation({
    mutationFn: async (newActiveState: boolean) => {
      const { error } = await supabase
        .from("regulation_sources")
        .update({ is_active: newActiveState })
        .eq("id", sourceId);
      if (error) throw error;
    },
    onSuccess: (_, newActiveState) => {
      queryClient.invalidateQueries({ queryKey: ["regulation-sources"] });
      toast({ 
        title: newActiveState ? "Source Enabled" : "Source Disabled",
        description: newActiveState 
          ? "This source will be included in scheduled scans." 
          : "This source will be skipped during scheduled scans."
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to Update",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    },
  });

  return (
    <Switch
      checked={isActive}
      onCheckedChange={(checked) => toggleMutation.mutate(checked)}
      disabled={toggleMutation.isPending}
      aria-label={isActive ? "Disable source" : "Enable source"}
    />
  );
}
