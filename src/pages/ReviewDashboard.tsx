import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { FileText, Bell, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { SubmissionDetail } from "@/components/dashboard/SubmissionDetail";
import { useSubmissions, SubmissionStatus } from "@/context/SubmissionContext";
import { DashboardSubmission, toDashboardSubmission } from "@/utils/submissionHelpers";
import { toast } from "sonner";

const ReviewDashboard = () => {
  const { submissions: contextSubmissions, updateSubmissionStatus, addNote } = useSubmissions();
  
  // Show only real submissions from database
  const allSubmissions = useMemo(() => {
    return contextSubmissions.map(toDashboardSubmission);
  }, [contextSubmissions]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Set initial selection
  useEffect(() => {
    if (allSubmissions.length > 0 && !selectedId) {
      setSelectedId(allSubmissions[0].id);
    }
  }, [allSubmissions, selectedId]);

  const selectedSubmission = allSubmissions.find((s) => s.id === selectedId);
  const newCount = allSubmissions.filter((s) => s.status === "new").length;

  const handleStatusChange = (id: string, status: DashboardSubmission["status"]) => {
    updateSubmissionStatus(id, status as SubmissionStatus);
  };

  const handleRefresh = () => {
    toast.success("Submissions refreshed");
  };

  return (
    <AdminLayout 
      title="Submissions" 
      description={`${allSubmissions.length} total submissions${newCount > 0 ? ` • ${newCount} new` : ''}`}
    >
      <div className="flex-1 flex overflow-hidden">
        {/* Submission List Sidebar */}
        <DashboardSidebar
          submissions={allSubmissions}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        {/* Detail View */}
        {selectedSubmission ? (
          <SubmissionDetail
            submission={selectedSubmission}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">
                No Submission Selected
              </h2>
              <p className="text-muted-foreground">
                Select a submission from the sidebar to view details
              </p>
            </motion.div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ReviewDashboard;
