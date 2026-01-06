import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PawPrint, Home, FileText, LogOut, Settings, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { SubmissionDetail } from "@/components/dashboard/SubmissionDetail";
import { mockSubmissions, MockSubmission } from "@/data/mockSubmissions";

const ReviewDashboard = () => {
  const [submissions, setSubmissions] = useState<MockSubmission[]>(mockSubmissions);
  const [selectedId, setSelectedId] = useState<string | null>(mockSubmissions[0]?.id || null);

  const selectedSubmission = submissions.find((s) => s.id === selectedId);
  const newCount = submissions.filter((s) => s.status === "new").length;

  const handleStatusChange = (id: string, status: MockSubmission["status"]) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );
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
        </div>

        <nav className="flex items-center gap-2">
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
          submissions={submissions}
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
