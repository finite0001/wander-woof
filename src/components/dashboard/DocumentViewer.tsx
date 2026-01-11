import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Download,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  Loader2,
  AlertCircle,
  Syringe,
  Shield,
  FlaskConical,
  Scissors,
  IdCard,
  ClipboardList,
  Heart,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { getSignedUrls } from "@/utils/storageService";
import { toast } from "sonner";
import {
  categorizeDocument,
  getCategoryColorClasses,
  type DocumentCategory,
} from "@/utils/documentCategorizer";

// Icon mapping for document categories
const CATEGORY_ICONS: Record<DocumentCategory["icon"], React.ComponentType<{ className?: string }>> = {
  syringe: Syringe,
  shield: Shield,
  flask: FlaskConical,
  scissors: Scissors,
  "id-card": IdCard,
  "file-text": FileText,
  clipboard: ClipboardList,
  heart: Heart,
};

interface UploadedFileInfo {
  id: string;
  name: string;
  type: string;
  path?: string;
  url?: string;
  uploadedAt?: Date;
}

interface DocumentViewerProps {
  file: UploadedFileInfo | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DocumentViewer({ file, isOpen, onClose }: DocumentViewerProps) {
  const [loading, setLoading] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check if this is a demo file with a direct URL
  const isDemoFile = file?.url && !file?.path;

  // Load signed URL when dialog opens
  useEffect(() => {
    if (isOpen && file) {
      setSignedUrl(null);
      setError(null);
      
      // If it's a demo file with a direct URL, use that
      if (file.url && !file.path) {
        setSignedUrl(file.url);
      } else if (file.path) {
        loadSignedUrl(file.path);
      } else {
        setError("This file is not stored in cloud storage");
      }
    }
  }, [isOpen, file?.path, file?.url]);

  const loadSignedUrl = async (path: string) => {
    setLoading(true);
    setError(null);

    try {
      const urls = await getSignedUrls([path]);
      const url = urls[path];
      
      if (url) {
        setSignedUrl(url);
      } else {
        setError("Could not generate download URL");
      }
    } catch (err) {
      console.error("Failed to get signed URL:", err);
      setError("Failed to load document");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!file) return;

    // If it's a demo file with a direct URL
    if (file.url && !file.path) {
      const link = document.createElement("a");
      link.href = file.url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`Downloading ${file.name}`);
      return;
    }

    // If we have a path, get a fresh signed URL
    if (file.path) {
      try {
        const urls = await getSignedUrls([file.path]);
        const url = urls[file.path];
        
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
    } else {
      toast.error("File not available for download");
    }
  };

  const handleOpenInNewTab = async () => {
    // If it's a demo file with a direct URL
    if (file?.url && !file?.path) {
      window.open(file.url, "_blank");
      return;
    }

    if (!file?.path) {
      toast.error("File not available");
      return;
    }

    try {
      const urls = await getSignedUrls([file.path]);
      const url = urls[file.path];
      
      if (url) {
        window.open(url, "_blank");
      } else {
        toast.error("Could not open file");
      }
    } catch (err) {
      toast.error("Failed to open file");
    }
  };

  const isImage = file?.type.startsWith("image/");
  const isPdf = file?.type === "application/pdf";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0">
        <DialogHeader className="p-4 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                {isImage ? (
                  <ImageIcon className="h-5 w-5 text-primary" />
                ) : (
                  <FileText className="h-5 w-5 text-primary" />
                )}
              </div>
              <div>
                <DialogTitle className="text-left">{file?.name}</DialogTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {file?.type.split("/")[1]?.toUpperCase()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleOpenInNewTab}>
                <ExternalLink className="h-4 w-4 mr-2" />
                Open in Tab
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden bg-muted/30 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3"
              >
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Loading document...</p>
              </motion.div>
            )}

            {error && !loading && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3 text-center p-8"
              >
                <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
                <p className="text-foreground font-medium">{error}</p>
                <p className="text-sm text-muted-foreground max-w-sm">
                  This might be a demo file without actual storage. Real uploaded documents will display here.
                </p>
              </motion.div>
            )}

            {!loading && !error && signedUrl && isImage && (
              <motion.img
                key="image"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                src={signedUrl}
                alt={file?.name}
                className="max-h-full max-w-full object-contain"
              />
            )}

            {!loading && !error && signedUrl && isPdf && (
              <motion.iframe
                key="pdf"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                src={signedUrl}
                className="w-full h-full border-0"
                title={file?.name}
              />
            )}

            {!loading && !error && !signedUrl && !file?.path && (
              <motion.div
                key="no-storage"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3 text-center p-8"
              >
                <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-foreground font-medium">Preview not available</p>
                <p className="text-sm text-muted-foreground max-w-sm">
                  This is a demo file. Documents uploaded through the intake form will have full preview and download capabilities.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface FileCardProps {
  file: UploadedFileInfo;
  onView: () => void;
  onDownload: () => void;
  isVerified?: boolean;
  onToggleVerified?: (fileId: string) => void;
}

export function FileCard({ file, onView, onDownload, isVerified = false, onToggleVerified }: FileCardProps) {
  const isImage = file.type.startsWith("image/");
  const hasStorage = !!file.path || !!file.url;
  
  // Auto-categorize based on filename
  const category = categorizeDocument(file.name);
  const colorClasses = getCategoryColorClasses(category.tailwindColor);
  const CategoryIcon = CATEGORY_ICONS[category.icon];

  return (
    <div
      className={cn(
        "flex items-center justify-between p-4 rounded-lg border transition-all",
        !hasStorage && "opacity-60",
        isVerified 
          ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800" 
          : "bg-muted/30 hover:bg-muted/50"
      )}
    >
      <div className="flex items-center gap-3">
        {/* Verification Checkbox */}
        {onToggleVerified && (
          <button
            onClick={() => onToggleVerified(file.id)}
            className={cn(
              "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all",
              isVerified
                ? "text-green-600 dark:text-green-400"
                : "text-muted-foreground hover:text-foreground"
            )}
            title={isVerified ? "Mark as not reviewed" : "Mark as reviewed"}
          >
            {isVerified ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>
        )}
        
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          colorClasses.bg
        )}>
          {isImage ? (
            <ImageIcon className={cn("h-5 w-5", colorClasses.text)} />
          ) : (
            <CategoryIcon className={cn("h-5 w-5", colorClasses.text)} />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className={cn(
              "font-medium",
              isVerified ? "text-green-700 dark:text-green-300" : "text-foreground"
            )}>
              {file.name}
            </p>
            {isVerified && (
              <Badge 
                variant="outline" 
                className="text-xs px-1.5 py-0 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-700"
              >
                Verified
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Badge 
              variant="outline" 
              className={cn(
                "text-xs px-1.5 py-0",
                colorClasses.bg,
                colorClasses.text,
                colorClasses.border
              )}
            >
              {category.label}
            </Badge>
            <span className="text-xs text-muted-foreground uppercase">
              {file.type.split("/")[1]}
            </span>
            {!hasStorage && (
              <span className="text-xs text-amber-600">(Demo file)</span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onView}>
          <ExternalLink className="h-4 w-4 mr-2" />
          View
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onDownload}
          disabled={!hasStorage}
        >
          <Download className="h-4 w-4 mr-2" />
          Download
        </Button>
      </div>
    </div>
  );
}
