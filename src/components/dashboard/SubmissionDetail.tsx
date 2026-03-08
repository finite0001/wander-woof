import { useState, useMemo, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  Dog,
  Cat,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  CheckCircle,
  CheckCircle2,
  MessageSquare,
  FileText,
  TestTube,
  ClipboardCheck,
  StickyNote,
  AlertTriangle,
  Plus,
  Filter,
  X,
  RotateCcw,
  Plane,
  PlaneTakeoff,
  PlaneLanding,
  Package,
  Briefcase,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ComplianceChecklist } from "@/components/checklist/ComplianceChecklist";
import { ExtractedDataTab } from "@/components/dashboard/ExtractedDataTab";

import { DocumentViewer, FileCard } from "@/components/dashboard/DocumentViewer";
import { RequestInfoDialog } from "@/components/dashboard/RequestInfoDialog";
import { RequestHistory } from "@/components/dashboard/RequestHistory";
import TimelineCalculator from "@/components/timeline/TimelineCalculator";
import { calculateTimeline } from "@/utils/timelineCalculator";
import {
  DashboardSubmission,
  getDaysUntilTravel,
  getUrgencyLevel,
} from "@/utils/submissionHelpers";
import { getSignedUrls } from "@/utils/storageService";
import { categorizeDocuments, getDocumentSummary, DOCUMENT_CATEGORIES } from "@/utils/documentCategorizer";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface SubmissionDetailProps {
  submission: DashboardSubmission;
  onStatusChange: (id: string, status: DashboardSubmission["status"]) => void;
}

export function SubmissionDetail({ submission, onStatusChange }: SubmissionDetailProps) {
  const [newNote, setNewNote] = useState("");
  const [notes, setNotes] = useState(submission.notes);

  // Sync notes when switching between submissions
  useEffect(() => {
    setNotes(submission.notes);
  }, [submission.id]);
  const [viewingFile, setViewingFile] = useState<typeof submission.uploadedFiles[0] | null>(null);
  const [isRequestInfoOpen, setIsRequestInfoOpen] = useState(false);
  const [requestHistoryRefresh, setRequestHistoryRefresh] = useState(0);
  const [documentFilter, setDocumentFilter] = useState<string | null>(null);
  const [verifiedDocuments, setVerifiedDocuments] = useState<Set<string>>(new Set());
  const [isSavingVerification, setIsSavingVerification] = useState(false);

  // Load verified documents from database on mount
  useEffect(() => {
    const loadVerifiedDocuments = async () => {
      try {
        const { data, error } = await supabase
          .from('submissions')
          .select('verified_document_ids')
          .eq('id', submission.id)
          .maybeSingle();
        
        if (error) {
          console.error('Error loading verified documents:', error);
          return;
        }
        
        if (data?.verified_document_ids) {
          setVerifiedDocuments(new Set(data.verified_document_ids));
        }
      } catch (err) {
        console.error('Error loading verified documents:', err);
      }
    };
    
    loadVerifiedDocuments();
  }, [submission.id]);

  // Persist verified documents to database
  const persistVerifiedDocuments = useCallback(async (docIds: Set<string>) => {
    setIsSavingVerification(true);
    try {
      const { error } = await supabase
        .from('submissions')
        .update({ verified_document_ids: Array.from(docIds) })
        .eq('id', submission.id);
      
      if (error) {
        console.error('Error saving verified documents:', error);
        toast.error('Failed to save verification status');
      }
    } catch (err) {
      console.error('Error saving verified documents:', err);
    } finally {
      setIsSavingVerification(false);
    }
  }, [submission.id]);

  const urgency = getUrgencyLevel(submission.travelDate);
  const daysUntil = getDaysUntilTravel(submission.travelDate);
  const PetIcon = submission.petSpecies === "Dog" ? Dog : Cat;

  const timeline = calculateTimeline(
    submission.destinationCountry,
    submission.travelDate,
    submission.petSpecies
  );

  // Categorize and sort files by priority
  const categorizedFiles = categorizeDocuments(submission.uploadedFiles);
  const documentSummary = getDocumentSummary(submission.uploadedFiles);

  // Filter files by selected category
  const filteredFiles = useMemo(() => {
    if (!documentFilter) return categorizedFiles;
    return categorizedFiles.filter(({ category }) => category.id === documentFilter);
  }, [categorizedFiles, documentFilter]);

  // Get unique categories present in the documents for filter buttons
  const availableCategories = useMemo(() => {
    const categoryIds = new Set(categorizedFiles.map(({ category }) => category.id));
    return Object.values(DOCUMENT_CATEGORIES).filter(cat => categoryIds.has(cat.id));
  }, [categorizedFiles]);

  // Document verification stats
  const verificationStats = useMemo(() => {
    const total = submission.uploadedFiles.length;
    const verified = verifiedDocuments.size;
    return { total, verified, remaining: total - verified };
  }, [submission.uploadedFiles.length, verifiedDocuments]);

  const handleToggleVerified = (fileId: string) => {
    setVerifiedDocuments(prev => {
      const next = new Set(prev);
      if (next.has(fileId)) {
        next.delete(fileId);
        toast.info("Document marked as not reviewed");
      } else {
        next.add(fileId);
        toast.success("Document verified");
      }
      // Persist to database
      persistVerifiedDocuments(next);
      return next;
    });
  };

  const handleVerifyAll = () => {
    const allIds = new Set(submission.uploadedFiles.map(f => f.id));
    setVerifiedDocuments(allIds);
    persistVerifiedDocuments(allIds);
    toast.success(`All ${allIds.size} documents marked as verified`);
  };

  const handleClearVerifications = () => {
    const emptySet = new Set<string>();
    setVerifiedDocuments(emptySet);
    persistVerifiedDocuments(emptySet);
    toast.info("All verifications cleared");
  };

  const handleDownloadFile = async (file: typeof submission.uploadedFiles[0]) => {
    const filePath = (file as { path?: string }).path;
    
    if (!filePath) {
      toast.error("This demo file cannot be downloaded");
      return;
    }

    try {
      const urls = await getSignedUrls([filePath]);
      const url = urls[filePath];
      
      if (url) {
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success(`Downloading ${file.name}`);
      } else {
        toast.error("Could not generate download URL");
      }
    } catch (err) {
      toast.error("Failed to download file");
    }
  };

  const handleMarkComplete = () => {
    onStatusChange(submission.id, "completed");
    toast.success("Submission marked as complete");
  };

  const handleMarkInReview = () => {
    onStatusChange(submission.id, "in_review");
    toast.success("Submission marked as in review");
  };

  const handleRequestInfo = () => {
    setIsRequestInfoOpen(true);
  };

  const handleAddNote = async () => {
    if (newNote.trim()) {
      const noteText = newNote.trim();
      setNotes([...notes, noteText]);
      setNewNote("");
      
      // Persist note to database
      try {
        const updatedNotes = [...notes, noteText];
        const { error } = await supabase
          .from('submissions')
          .update({ notes: updatedNotes })
          .eq('id', submission.id);
        
        if (error) {
          console.error('Error saving note:', error);
          toast.error("Failed to save note");
        } else {
          toast.success("Note added and saved");
        }
      } catch (err) {
        console.error('Error saving note:', err);
        toast.error("Failed to save note");
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b bg-card">
        <div className="flex items-start justify-between gap-4">
          {/* Pet & Owner Info */}
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-16 h-16 rounded-xl flex items-center justify-center",
              urgency === "critical" ? "bg-red-100 dark:bg-red-900/30" :
              urgency === "urgent" ? "bg-amber-100 dark:bg-amber-900/30" :
              "bg-primary/10"
            )}>
              <PetIcon className={cn(
                "h-8 w-8",
                urgency === "critical" ? "text-red-600" :
                urgency === "urgent" ? "text-amber-600" :
                "text-primary"
              )} />
            </div>

            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold text-foreground">
                  {submission.petName}
                </h1>
                <Badge variant={
                  submission.status === "new" ? "default" :
                  submission.status === "in_review" ? "secondary" : "outline"
                }>
                  {submission.status === "new" ? "New" :
                   submission.status === "in_review" ? "In Review" : "Completed"}
                </Badge>
                {urgency !== "normal" && (
                  <Badge variant={urgency === "critical" ? "destructive" : "secondary"} className={cn(
                    urgency === "urgent" && "bg-amber-100 text-amber-700 hover:bg-amber-100"
                  )}>
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {urgency === "critical" ? "Critical" : "Urgent"}
                  </Badge>
                )}
              </div>

              <p className="text-muted-foreground mb-2">
                {submission.petBreed} • {submission.petSpecies}
              </p>

              <div className="flex items-center gap-4 text-sm">
                <span className="text-foreground font-medium">{submission.ownerName}</span>
                <a href={`mailto:${submission.ownerEmail}`} className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors">
                  <Mail className="h-3.5 w-3.5" />
                  {submission.ownerEmail}
                </a>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  {submission.ownerPhone}
                </span>
              </div>
            </div>
          </div>

          {/* Travel Info & Actions */}
          <div className="text-right">
            <div className="flex items-center justify-end gap-4 mb-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-foreground">{submission.destinationCountry}</span>
              </div>
              <div className={cn(
                "flex items-center gap-2 px-3 py-1 rounded-full",
                urgency === "critical" && "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
                urgency === "urgent" && "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400",
                urgency === "normal" && "bg-muted text-muted-foreground"
              )}>
                <Calendar className="h-4 w-4" />
                <span className="font-medium">{format(submission.travelDate, "MMM d, yyyy")}</span>
                <span className="text-sm">({daysUntil} days)</span>
              </div>
            </div>

            {/* Travel Logistics Display */}
            {submission.travelLogistics && (
              <div className="flex items-center justify-end gap-3 mb-3">
                {/* Flight Route */}
                {(submission.travelLogistics.departureAirport || submission.travelLogistics.arrivalAirport) && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <PlaneTakeoff className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-300">
                      {submission.travelLogistics.departureAirport || "TBD"}
                    </span>
                    <Plane className="h-3 w-3 text-blue-400" />
                    <PlaneLanding className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-300">
                      {submission.travelLogistics.arrivalAirport || "TBD"}
                    </span>
                    {submission.travelLogistics.airline && (
                      <span className="text-xs text-blue-600 dark:text-blue-400 ml-1">
                        ({submission.travelLogistics.airline})
                      </span>
                    )}
                  </div>
                )}
                
                {/* Travel Type Badge */}
                {submission.travelLogistics.travelType && (
                  <div className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-medium text-sm",
                    submission.travelLogistics.travelType === "cabin" && 
                      "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300",
                    submission.travelLogistics.travelType === "cargo" && 
                      "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300",
                    submission.travelLogistics.travelType === "checked_baggage" && 
                      "bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300"
                  )}>
                    {submission.travelLogistics.travelType === "cabin" && (
                      <>
                        <Briefcase className="h-3.5 w-3.5" />
                        <span>Cabin</span>
                      </>
                    )}
                    {submission.travelLogistics.travelType === "cargo" && (
                      <>
                        <Package className="h-3.5 w-3.5" />
                        <span>Cargo</span>
                      </>
                    )}
                    {submission.travelLogistics.travelType === "checked_baggage" && (
                      <>
                        <Briefcase className="h-3.5 w-3.5" />
                        <span>Checked</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 justify-end">
              {submission.status !== "in_review" && (
                <Button variant="outline" size="sm" onClick={handleMarkInReview}>
                  <Clock className="h-4 w-4 mr-2" />
                  Start Review
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handleRequestInfo}>
                <MessageSquare className="h-4 w-4 mr-2" />
                Request Info
              </Button>
              <Button size="sm" onClick={handleMarkComplete} disabled={submission.status === "completed"}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark Complete
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Content */}
      <Tabs defaultValue="records" className="flex-1 flex flex-col overflow-hidden">
        <div className="px-6 border-b bg-card">
          <TabsList className="h-12">
            <TabsTrigger value="records" className="gap-2">
              <FileText className="h-4 w-4" />
              Medical Records
            </TabsTrigger>
            <TabsTrigger value="extracted" className="gap-2">
              <TestTube className="h-4 w-4" />
              Extracted Data
            </TabsTrigger>
            <TabsTrigger value="checklist" className="gap-2">
              <ClipboardCheck className="h-4 w-4" />
              Compliance
            </TabsTrigger>
            <TabsTrigger value="timeline" className="gap-2">
              <Calendar className="h-4 w-4" />
              Timeline
            </TabsTrigger>
            <TabsTrigger value="notes" className="gap-2">
              <StickyNote className="h-4 w-4" />
              Notes
              {notes.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                  {notes.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6">
            {/* Medical Records Tab */}
            <TabsContent value="records" className="mt-0">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CardTitle className="text-lg">Uploaded Files</CardTitle>
                          {/* Verification Progress */}
                          {verificationStats.total > 0 && (
                            <Badge 
                              variant={verificationStats.remaining === 0 ? "default" : "secondary"}
                              className={cn(
                                "text-xs",
                                verificationStats.remaining === 0 && "bg-green-600 hover:bg-green-600"
                              )}
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              {verificationStats.verified}/{verificationStats.total} verified
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {verificationStats.verified > 0 && verificationStats.remaining > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs"
                              onClick={handleClearVerifications}
                            >
                              <RotateCcw className="h-3 w-3 mr-1" />
                              Reset
                            </Button>
                          )}
                          {verificationStats.remaining > 0 && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs"
                              onClick={handleVerifyAll}
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Verify All
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {/* Document Summary */}
                      {documentSummary.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {documentSummary.map(({ category, count }) => (
                            <Badge 
                              key={category.id} 
                              variant="outline" 
                              className="text-xs px-1.5 py-0"
                            >
                              {category.label} {count > 1 && `(${count})`}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      {/* Filter Buttons */}
                      {availableCategories.length > 1 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Filter className="h-3.5 w-3.5" />
                            <span>Filter:</span>
                          </div>
                          <Button
                            variant={documentFilter === null ? "secondary" : "ghost"}
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => setDocumentFilter(null)}
                          >
                            All ({categorizedFiles.length})
                          </Button>
                          {availableCategories.map((category) => {
                            const count = categorizedFiles.filter(f => f.category.id === category.id).length;
                            return (
                              <Button
                                key={category.id}
                                variant={documentFilter === category.id ? "secondary" : "ghost"}
                                size="sm"
                                className={cn(
                                  "h-7 text-xs gap-1.5",
                                  documentFilter === category.id && "ring-1 ring-offset-1"
                                )}
                                style={{
                                  ...(documentFilter === category.id && {
                                    borderColor: category.color,
                                    backgroundColor: `${category.color}15`,
                                  })
                                }}
                                onClick={() => setDocumentFilter(
                                  documentFilter === category.id ? null : category.id
                                )}
                              >
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: category.color }}
                                />
                                {category.label} ({count})
                              </Button>
                            );
                          })}
                          {documentFilter && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-muted-foreground"
                              onClick={() => setDocumentFilter(null)}
                            >
                              <X className="h-3 w-3 mr-1" />
                              Clear
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {filteredFiles.length > 0 ? (
                        filteredFiles.map(({ file }) => {
                          const typedFile = file as typeof submission.uploadedFiles[0];
                          return (
                            <FileCard
                              key={typedFile.id}
                              file={{
                                id: typedFile.id,
                                name: typedFile.name,
                                type: typedFile.type,
                                uploadedAt: typedFile.uploadedAt,
                                path: (typedFile as { path?: string }).path,
                                url: (typedFile as { url?: string }).url,
                              }}
                              onView={() => setViewingFile(typedFile)}
                              onDownload={() => handleDownloadFile(typedFile)}
                              isVerified={verifiedDocuments.has(typedFile.id)}
                              onToggleVerified={handleToggleVerified}
                            />
                          );
                        })
                      ) : documentFilter ? (
                        <div className="p-8 text-center border-2 border-dashed rounded-lg">
                          <Filter className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                          <p className="text-muted-foreground">No files match this filter</p>
                          <Button
                            variant="link"
                            size="sm"
                            className="mt-2"
                            onClick={() => setDocumentFilter(null)}
                          >
                            Clear filter
                          </Button>
                        </div>
                      ) : (
                        <div className="p-8 text-center border-2 border-dashed rounded-lg">
                          <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                          <p className="text-muted-foreground">No files uploaded</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Extracted Data Tab */}
            <TabsContent value="extracted" className="mt-0">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <ExtractedDataTab
                  submissionId={submission.id}
                  destinationCountry={submission.destinationCountry}
                  travelDate={submission.travelDate}
                  microchipNumber={submission.microchipNumber}
                  extractedData={submission.extractedData}
                  processingStatus={submission.processingStatus}
                />
              </motion.div>
            </TabsContent>

            {/* Compliance Checklist Tab */}
            <TabsContent value="checklist" className="mt-0">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <ComplianceChecklist
                  destinationCountry={submission.destinationCountry}
                  petData={{
                    species: submission.petSpecies,
                    petName: submission.petName,
                    microchipNumber: submission.microchipNumber,
                  }}
                />
              </motion.div>
            </TabsContent>

            {/* Timeline Tab */}
            <TabsContent value="timeline" className="mt-0">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardContent className="pt-6">
                    {timeline ? (
                      <TimelineCalculator timeline={timeline} />
                    ) : (
                      <div className="p-8 text-center">
                        <p className="text-muted-foreground">
                          Could not calculate timeline for this destination.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>


            {/* Notes Tab */}
            <TabsContent value="notes" className="mt-0">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Request History */}
                <RequestHistory
                  submissionId={submission.id}
                  uploadedFiles={submission.uploadedFiles}
                  refreshTrigger={requestHistoryRefresh}
                />

                {/* Add Note */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Add Note</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Textarea
                        placeholder="Add internal notes about this submission..."
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        rows={3}
                      />
                      <Button onClick={handleAddNote} disabled={!newNote.trim()}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Note
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Notes List */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Notes History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {notes.length > 0 ? (
                      <div className="space-y-3">
                        {notes.map((note, index) => (
                          <div
                            key={index}
                            className="p-4 rounded-lg border bg-muted/30"
                          >
                            <p className="text-foreground">{note}</p>
                            <p className="text-xs text-muted-foreground mt-2">
                              Dr. Susan Edler • Just now
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center border-2 border-dashed rounded-lg">
                        <StickyNote className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                        <p className="text-muted-foreground">No notes yet</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>

      {/* Document Viewer Dialog */}
      <DocumentViewer
        file={viewingFile ? {
          ...viewingFile,
          path: (viewingFile as { path?: string }).path,
          url: (viewingFile as { url?: string }).url,
        } : null}
        isOpen={!!viewingFile}
        onClose={() => setViewingFile(null)}
      />

      {/* Request Info Dialog */}
      <RequestInfoDialog
        isOpen={isRequestInfoOpen}
        onClose={() => setIsRequestInfoOpen(false)}
        submissionId={submission.id}
        ownerEmail={submission.ownerEmail}
        ownerName={submission.ownerName}
        petName={submission.petName}
        uploadedFiles={submission.uploadedFiles}
        onRequestSent={() => setRequestHistoryRefresh((prev) => prev + 1)}
      />
    </div>
  );
}
