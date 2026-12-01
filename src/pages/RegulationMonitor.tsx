import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SEO } from "@/components/SEO";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Globe, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  ExternalLink,
  Eye,
  Settings
} from "lucide-react";
import { ScanScheduleSettings } from "@/components/monitor/ScanScheduleSettings";
import { AddSourceDialog } from "@/components/monitor/AddSourceDialog";
import { EmptyState } from "@/components/ui/empty-state";
import { DeleteSourceButton } from "@/components/monitor/DeleteSourceButton";
import { ToggleSourceActive } from "@/components/monitor/ToggleSourceActive";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const COUNTRY_FLAGS: Record<string, string> = {
  "Australia": "🇦🇺",
  "Brazil": "🇧🇷",
  "Canada": "🇨🇦",
  "China": "🇨🇳",
  "France": "🇫🇷",
  "Germany": "🇩🇪",
  "Ireland": "🇮🇪",
  "Japan": "🇯🇵",
  "Mexico": "🇲🇽",
  "New Zealand": "🇳🇿",
  "Philippines": "🇵🇭",
  "Singapore": "🇸🇬",
  "South Africa": "🇿🇦",
  "South Korea": "🇰🇷",
  "Spain": "🇪🇸",
  "Thailand": "🇹🇭",
  "United Arab Emirates": "🇦🇪",
  "United Kingdom": "🇬🇧",
  "United States": "🇺🇸",
};

const getCountryFlag = (country: string): string => {
  return COUNTRY_FLAGS[country] || "🌍";
};

type RegulationSource = {
  id: string;
  country: string;
  source_type: string;
  url: string;
  title: string;
  last_scraped_at: string | null;
  last_content_summary: string | null;
  is_active: boolean;
};

type RegulationChange = {
  id: string;
  source_id: string;
  detected_at: string;
  change_summary: string;
  change_details: string | null;
  is_reviewed: boolean;
  regulation_sources?: RegulationSource;
};

export default function RegulationMonitor() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [scanningSource, setScanningSource] = useState<string | null>(null);

  const { data: sources, isLoading: sourcesLoading } = useQuery({
    queryKey: ["regulation-sources"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("regulation_sources")
        .select("*")
        .order("country", { ascending: true });
      if (error) throw error;
      return data as RegulationSource[];
    },
  });

  const { data: changes, isLoading: changesLoading } = useQuery({
    queryKey: ["regulation-changes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("regulation_changes")
        .select("*, regulation_sources(*)")
        .order("detected_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as RegulationChange[];
    },
  });

  const scanMutation = useMutation({
    mutationFn: async (sourceId?: string) => {
      const { data, error } = await supabase.functions.invoke("monitor-regulations", {
        body: sourceId ? { sourceId } : {},
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["regulation-sources"] });
      queryClient.invalidateQueries({ queryKey: ["regulation-changes"] });
      const changesFound = data.results?.filter((r: { status: string }) => r.status === "changed").length || 0;
      toast({
        title: "Scan Complete",
        description: changesFound > 0 
          ? `Found ${changesFound} change(s) across ${data.results?.length || 0} sources` 
          : `Checked ${data.results?.length || 0} sources - no changes detected`,
      });
      setScanningSource(null);
    },
    onError: (error) => {
      toast({
        title: "Scan Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
      setScanningSource(null);
    },
  });

  const markReviewedMutation = useMutation({
    mutationFn: async (changeId: string) => {
      const { error } = await supabase
        .from("regulation_changes")
        .update({ is_reviewed: true, reviewed_at: new Date().toISOString() })
        .eq("id", changeId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["regulation-changes"] });
      toast({ title: "Marked as reviewed" });
    },
  });

  const groupedSources = sources?.reduce((acc, source) => {
    if (!acc[source.country]) acc[source.country] = [];
    acc[source.country].push(source);
    return acc;
  }, {} as Record<string, RegulationSource[]>);

  const unreviewedCount = changes?.filter((c) => !c.is_reviewed).length || 0;

  return (
    <>
      <SEO 
        title="Regulation Monitor | Wanderwoof Admin"
        description="Monitor pet travel regulations across countries"
        noIndex
      />
      <AdminLayout 
        title="Regulation Monitor" 
        description="AI-powered monitoring of pet travel regulations"
      >
        <div className="p-6">
          <div className="flex items-center justify-end mb-6 gap-2">
            <AddSourceDialog />
            <Button 
              onClick={() => scanMutation.mutate(undefined)} 
              disabled={scanMutation.isPending}
              variant="outline"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${scanMutation.isPending ? "animate-spin" : ""}`} />
              Scan All Sources
            </Button>
          </div>

          <Tabs defaultValue="sources" className="space-y-6">
          <TabsList>
            <TabsTrigger value="sources">
              <Globe className="h-4 w-4 mr-2" />
              Sources ({sources?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="changes" className="relative">
              <AlertCircle className="h-4 w-4 mr-2" />
              Changes
              {unreviewedCount > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {unreviewedCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sources">
            {sourcesLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading sources...</div>
            ) : !groupedSources || Object.keys(groupedSources).length === 0 ? (
              <EmptyState
                icon={Globe}
                title="No sources monitored yet"
                description="Add a regulation source to start tracking import-requirement changes for your destination countries."
              />
            ) : (
              <div className="grid gap-6">
                {groupedSources && Object.entries(groupedSources).map(([country, countrySources]) => (
                  <Card key={country}>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2">
                        <span className="text-2xl" role="img" aria-label={`${country} flag`}>{getCountryFlag(country)}</span>
                        {country}
                      </CardTitle>
                      <CardDescription>
                        {countrySources.length} monitored source{countrySources.length !== 1 ? "s" : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {countrySources.map((source) => (
                          <div 
                            key={source.id} 
                            className={`flex items-center justify-between p-3 rounded-lg border ${source.is_active ? "bg-muted/50" : "bg-muted/20 opacity-60"}`}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium truncate">{source.title}</span>
                                <Badge variant={source.source_type === "official" ? "default" : "secondary"}>
                                  {source.source_type}
                                </Badge>
                                {!source.is_active && (
                                  <Badge variant="outline" className="text-muted-foreground">
                                    Disabled
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                <a 
                                  href={source.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 hover:text-primary truncate max-w-[300px]"
                                >
                                  <ExternalLink className="h-3 w-3 flex-shrink-0" />
                                  <span className="truncate">{source.url}</span>
                                </a>
                                {source.last_scraped_at && (
                                  <span className="flex items-center gap-1 flex-shrink-0">
                                    <Clock className="h-3 w-3" />
                                    {format(new Date(source.last_scraped_at), "MMM d, h:mm a")}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <ToggleSourceActive sourceId={source.id} isActive={source.is_active} />
                              <Button aria-label="Scan source"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setScanningSource(source.id);
                                  scanMutation.mutate(source.id);
                                }}
                                disabled={scanMutation.isPending && scanningSource === source.id}
                              >
                                <RefreshCw className={`h-4 w-4 ${scanMutation.isPending && scanningSource === source.id ? "animate-spin" : ""}`} />
                              </Button>
                              <DeleteSourceButton sourceId={source.id} sourceTitle={source.title} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="changes">
            {changesLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading changes...</div>
            ) : changes && changes.length > 0 ? (
              <div className="space-y-4">
                {changes.map((change) => (
                  <Card key={change.id} className={change.is_reviewed ? "opacity-60" : ""}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {change.is_reviewed ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-amber-500" />
                          )}
                          {change.regulation_sources?.title || "Unknown Source"}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {change.regulation_sources?.country}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(change.detected_at), "MMM d, yyyy h:mm a")}
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-foreground mb-4">{change.change_summary}</p>
                      {!change.is_reviewed && (
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => markReviewedMutation.mutate(change.id)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Mark Reviewed
                          </Button>
                          {change.regulation_sources?.url && (
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                            >
                              <a 
                                href={change.regulation_sources.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="h-4 w-4 mr-2" />
                                View Source
                              </a>
                            </Button>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                  <p>No regulation changes detected yet.</p>
                  <p className="text-sm mt-1">Run a scan to check for updates.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="settings">
            <ScanScheduleSettings />
          </TabsContent>
        </Tabs>
        </div>
      </AdminLayout>
    </>
  );
}
