import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PawPrint, Home, FileText, Settings, Bell, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
    <div className="min-h-screen flex flex-col bg-background">
      {/* Dashboard Header */}
      <header className="h-14 border-b bg-card flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <PawPrint className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">Wanderwoof</span>
          </Link>
          <Badge variant="secondary" className="font-normal">
            Admin Dashboard
          </Badge>
          {contextSubmissions.length > 0 && (
            <Badge variant="outline" className="font-normal text-emerald-600 border-emerald-300">
              {contextSubmissions.length} real submission{contextSubmissions.length !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>

        <nav className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleRefresh} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/" className="gap-2">
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-4 w-4" />
            {newCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                {newCount}
              </span>
            )}
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </nav>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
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
    </div>
  );
};

export default ReviewDashboard;
