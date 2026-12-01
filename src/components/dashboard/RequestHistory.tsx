import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Clock, Mail, FileText, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { getItemLabel, STANDARD_ITEMS } from "./RequestInfoDialog";

interface InformationRequest {
  id: string;
  submission_id: string;
  requested_items: string[];
  additional_message: string | null;
  sent_to_email: string;
  created_at: string;
}

interface RequestHistoryProps {
  submissionId: string;
  uploadedFiles?: Array<{ id: string; name: string }>;
  refreshTrigger?: number;
}

export function RequestHistory({ submissionId, uploadedFiles, refreshTrigger }: RequestHistoryProps) {
  const [requests, setRequests] = useState<InformationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("information_requests")
        .select("*")
        .eq("submission_id", submissionId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error("Error fetching request history:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [submissionId, refreshTrigger]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Request History
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Request History
          {requests.length > 0 && (
            <Badge variant="secondary" className="ml-2">
              {requests.length}
            </Badge>
          )}
        </CardTitle>
        <Button aria-label="Refresh" variant="ghost" size="sm" onClick={fetchRequests}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <div className="p-6 text-center border-2 border-dashed rounded-lg">
            <Mail className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No information requests sent yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="p-4 rounded-lg border bg-muted/30 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>Sent to {request.sent_to_email}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(request.created_at), "MMM d, yyyy 'at' h:mm a")}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {request.requested_items.map((itemId) => (
                    <Badge key={itemId} variant="outline" className="gap-1">
                      <FileText className="h-3 w-3" />
                      {getItemLabel(itemId, uploadedFiles)}
                    </Badge>
                  ))}
                </div>

                {request.additional_message && (
                  <p className="text-sm text-muted-foreground italic border-l-2 border-muted pl-3">
                    "{request.additional_message}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
