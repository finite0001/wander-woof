import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { FileText, Bell, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { SubmissionDetail } from "@/components/dashboard/SubmissionDetail";
import { useSubmissions, Submission, SubmissionStatus } from "@/context/SubmissionContext";
import { mockSubmissions, MockSubmission } from "@/data/mockSubmissions";
import { toast } from "sonner";

// Convert context submission to MockSubmission format for compatibility
function toMockSubmission(sub: Submission): MockSubmission {
  return {
    id: sub.id,
    petName: sub.petName,
    petSpecies: sub.petSpecies,
    petBreed: sub.petBreed,
    ownerName: sub.ownerName,
    ownerEmail: sub.ownerEmail,
    ownerPhone: sub.ownerPhone,
    destinationCountry: sub.destinationCountry,
    travelDate: sub.travelDate,
    submissionDate: sub.createdAt,
    status: sub.status,
    processingStatus: sub.processingStatus,
    microchipNumber: sub.microchipNumber,
    notes: sub.notes,
    uploadedFiles: sub.uploadedFiles.map(f => ({
      id: f.id,
      name: f.name,
      type: f.type,
      uploadedAt: f.uploadedAt,
    })),
    extractedData: sub.extractedData,
  };
}

const ReviewDashboard = () => {
  const { submissions: contextSubmissions, updateSubmissionStatus, addNote } = useSubmissions();
  
  // Combine mock submissions with real submissions from context
  const allSubmissions = useMemo(() => {
    const realSubmissions = contextSubmissions.map(toMockSubmission);
    // Filter out any mock submissions that might conflict with real ones
    const mockOnly = mockSubmissions.filter(
      mock => !realSubmissions.some(real => real.id === mock.id)
    );
    return [...realSubmissions, ...mockOnly];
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

  const handleStatusChange = (id: string, status: MockSubmission["status"]) => {
    // Check if this is a real submission from context
    const isContextSubmission = contextSubmissions.some(s => s.id === id);
    
    if (isContextSubmission) {
      updateSubmissionStatus(id, status as SubmissionStatus);
    }
    
    // For mock submissions, we just show a toast (they're not persisted)
    if (!isContextSubmission) {
      toast.info("Demo submission status updated (not persisted)");
    }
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
