import { useState } from "react";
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
  MessageSquare,
  FileText,
  TestTube,
  ClipboardCheck,
  StickyNote,
  AlertTriangle,
  ExternalLink,
  Eye,
  Download,
  Send,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ComplianceChecklist } from "@/components/checklist/ComplianceChecklist";
import TimelineCalculator from "@/components/timeline/TimelineCalculator";
import { calculateTimeline } from "@/utils/timelineCalculator";
import {
  MockSubmission,
  getDaysUntilTravel,
  getUrgencyLevel,
} from "@/data/mockSubmissions";
import { toast } from "sonner";

interface SubmissionDetailProps {
  submission: MockSubmission;
  onStatusChange: (id: string, status: MockSubmission["status"]) => void;
}

export function SubmissionDetail({ submission, onStatusChange }: SubmissionDetailProps) {
  const [newNote, setNewNote] = useState("");
  const [notes, setNotes] = useState(submission.notes);

  const urgency = getUrgencyLevel(submission.travelDate);
  const daysUntil = getDaysUntilTravel(submission.travelDate);
  const PetIcon = submission.petSpecies === "Dog" ? Dog : Cat;

  const timeline = calculateTimeline(
    submission.destinationCountry,
    submission.travelDate,
    submission.petSpecies
  );

  const handleMarkComplete = () => {
    onStatusChange(submission.id, "completed");
    toast.success("Submission marked as complete");
  };

  const handleMarkInReview = () => {
    onStatusChange(submission.id, "in_review");
    toast.success("Submission marked as in review");
  };

  const handleRequestInfo = () => {
    toast.success("Request sent to " + submission.ownerEmail);
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      setNotes([...notes, newNote.trim()]);
      setNewNote("");
      toast.success("Note added");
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
                  <CardHeader>
                    <CardTitle className="text-lg">Uploaded Files</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {submission.uploadedFiles.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <FileText className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{file.name}</p>
                              <p className="text-sm text-muted-foreground">
                                Uploaded {format(file.uploadedAt, "MMM d, yyyy")}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </Button>
                          </div>
                        </div>
                      ))}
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
                className="space-y-4"
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Pet Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Pet Name</p>
                        <p className="font-medium text-foreground">{submission.petName}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Species</p>
                        <p className="font-medium text-foreground">{submission.petSpecies}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Breed</p>
                        <p className="font-medium text-foreground">{submission.petBreed}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Microchip Number</p>
                        <p className="font-medium text-foreground font-mono">{submission.microchipNumber}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TestTube className="h-5 w-5 text-primary" />
                      AI Extraction Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-8 text-center border-2 border-dashed rounded-lg">
                      <TestTube className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground mb-2">
                        AI document parsing coming soon
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Medical records will be automatically analyzed to extract vaccination dates, test results, and more.
                      </p>
                    </div>
                  </CardContent>
                </Card>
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
    </div>
  );
}
