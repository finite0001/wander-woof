import { useState } from "react";
import { Send, FileText, Syringe, TestTube, Stethoscope, PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface RequestInfoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  submissionId: string;
  ownerEmail: string;
  ownerName: string;
  petName: string;
  uploadedFiles: Array<{ id: string; name: string; type: string }>;
  onRequestSent?: () => void;
}

export const STANDARD_ITEMS = [
  { id: "vaccination_records", label: "Vaccination Records", icon: Syringe },
  { id: "rabies_certificate", label: "Rabies Certificate", icon: FileText },
  { id: "health_certificate", label: "Health Certificate", icon: Stethoscope },
  { id: "blood_test_results", label: "Blood Test Results", icon: TestTube },
  { id: "microchip_info", label: "Microchip Information", icon: PawPrint },
  { id: "parasite_treatment", label: "Parasite Treatment Records", icon: FileText },
];

export function getItemLabel(itemId: string, uploadedFiles?: Array<{ id: string; name: string }>) {
  const standardItem = STANDARD_ITEMS.find((item) => item.id === itemId);
  if (standardItem) return standardItem.label;
  const uploadedFile = uploadedFiles?.find((file) => file.id === itemId);
  return uploadedFile ? uploadedFile.name : itemId;
}

export function RequestInfoDialog({
  isOpen,
  onClose,
  submissionId,
  ownerEmail,
  ownerName,
  petName,
  uploadedFiles,
  onRequestSent,
}: RequestInfoDialogProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [additionalMessage, setAdditionalMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleToggleItem = (itemId: string) => {
    setSelectedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSendRequest = async () => {
    if (selectedItems.length === 0) {
      toast.error("Please select at least one item to request");
      return;
    }

    setIsSending(true);

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();

      // Save request to database
      const { error } = await supabase.from("information_requests").insert({
        submission_id: submissionId,
        requested_by: user?.id,
        requested_items: selectedItems,
        additional_message: additionalMessage || null,
        sent_to_email: ownerEmail,
      });

      if (error) throw error;

      const selectedLabels = selectedItems.map((id) => getItemLabel(id, uploadedFiles));

      toast.success(
        `Information request sent to ${ownerEmail}`,
        {
          description: `Requested: ${selectedLabels.join(", ")}`,
        }
      );

      setSelectedItems([]);
      setAdditionalMessage("");
      onRequestSent?.();
      onClose();
    } catch (error) {
      console.error("Error saving request:", error);
      toast.error("Failed to save request. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = () => {
    setSelectedItems([]);
    setAdditionalMessage("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] bg-background">
        <DialogHeader>
          <DialogTitle>Request Information</DialogTitle>
          <DialogDescription>
            Select the items you need {ownerName} to review or resubmit for {petName}.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {/* Standard Items Section */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-muted-foreground">
              Standard Documents
            </Label>
            <div className="grid gap-2">
              {STANDARD_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <label
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 cursor-pointer transition-colors"
                  >
                    <Checkbox
                      checked={selectedItems.includes(item.id)}
                      onCheckedChange={() => handleToggleItem(item.id)}
                    />
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Uploaded Files Section */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-3">
              <Label className="text-sm font-medium text-muted-foreground">
                Submitted Files (Request Review/Resubmit)
              </Label>
              <div className="grid gap-2">
                {uploadedFiles.map((file) => (
                  <label
                    key={file.id}
                    className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 cursor-pointer transition-colors"
                  >
                    <Checkbox
                      checked={selectedItems.includes(file.id)}
                      onCheckedChange={() => handleToggleItem(file.id)}
                    />
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{file.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Additional Message */}
          <div className="space-y-2">
            <Label htmlFor="additional-message" className="text-sm font-medium text-muted-foreground">
              Additional Message (Optional)
            </Label>
            <Textarea
              id="additional-message"
              placeholder="Add any specific instructions or details..."
              value={additionalMessage}
              onChange={(e) => setAdditionalMessage(e.target.value)}
              rows={3}
            />
          </div>

          {/* Selected Summary */}
          {selectedItems.length > 0 && (
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-sm text-primary font-medium">
                {selectedItems.length} item{selectedItems.length !== 1 ? "s" : ""} selected
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSending}>
            Cancel
          </Button>
          <Button
            onClick={handleSendRequest}
            disabled={selectedItems.length === 0 || isSending}
          >
            <Send className="h-4 w-4 mr-2" />
            {isSending ? "Sending..." : "Send Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
