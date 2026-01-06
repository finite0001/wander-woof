import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Settings, Clock, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";

type ScheduleOption = "hourly" | "daily" | "weekly";

const SCHEDULE_LABELS: Record<ScheduleOption, { label: string; description: string }> = {
  hourly: { label: "Hourly", description: "Every hour at minute 0" },
  daily: { label: "Daily", description: "Every day at 6:00 AM UTC" },
  weekly: { label: "Weekly", description: "Every Monday at 6:00 AM UTC" },
};

export function ScanScheduleSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleOption>("daily");

  const { data: settings, isLoading } = useQuery({
    queryKey: ["scan-schedule-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "regulation_scan_schedule")
        .single();
      
      if (error) throw error;
      return data?.value as { schedule: ScheduleOption; cron: string } | null;
    },
  });

  useEffect(() => {
    if (settings?.schedule) {
      setSelectedSchedule(settings.schedule);
    }
  }, [settings]);

  const updateScheduleMutation = useMutation({
    mutationFn: async (schedule: ScheduleOption) => {
      const { data, error } = await supabase.functions.invoke("update-scan-schedule", {
        body: { schedule },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["scan-schedule-settings"] });
      toast({
        title: "Schedule Updated",
        description: data.message || `Scan schedule changed to ${data.schedule}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to Update Schedule",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (selectedSchedule !== settings?.schedule) {
      updateScheduleMutation.mutate(selectedSchedule);
    }
  };

  const hasChanges = selectedSchedule !== settings?.schedule;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Scan Schedule
        </CardTitle>
        <CardDescription>
          Configure how often regulation sources are automatically scanned for changes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <RadioGroup
          value={selectedSchedule}
          onValueChange={(value) => setSelectedSchedule(value as ScheduleOption)}
          className="space-y-3"
        >
          {(Object.keys(SCHEDULE_LABELS) as ScheduleOption[]).map((option) => (
            <div key={option} className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <RadioGroupItem value={option} id={option} className="mt-1" />
              <Label htmlFor={option} className="flex-1 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{SCHEDULE_LABELS[option].label}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {SCHEDULE_LABELS[option].description}
                </p>
              </Label>
            </div>
          ))}
        </RadioGroup>

        <div className="flex items-center justify-between pt-4 border-t">
          <p className="text-sm text-muted-foreground">
            Current: <span className="font-medium">{settings?.schedule || "daily"}</span>
          </p>
          <Button 
            onClick={handleSave} 
            disabled={!hasChanges || updateScheduleMutation.isPending}
          >
            {updateScheduleMutation.isPending && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}
            Save Changes
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
