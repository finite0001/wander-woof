import { useCallback, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  X,
  FileText,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { UploadedFile } from "@/types/intake";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { uploadFile, deleteFile } from "@/utils/storageService";
import { toast } from "sonner";

interface DocumentUploadStepProps {
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
}

interface UploadingFile {
  id: string;
  name: string;
  progress: number;
  status: "uploading" | "success" | "error";
  error?: string;
}

const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 10;

const DocumentUploadStep = ({ files, onFilesChange }: DocumentUploadStepProps) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  // Generate image previews
  useEffect(() => {
    files.forEach((file) => {
      if (file.type.startsWith("image/") && !previews[file.id]) {
        // Use storage URL if available, otherwise read from File object
        if (file.url) {
          setPreviews((prev) => ({
            ...prev,
            [file.id]: file.url!,
          }));
        } else if (file.file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            setPreviews((prev) => ({
              ...prev,
              [file.id]: e.target?.result as string,
            }));
          };
          reader.readAsDataURL(file.file);
        }
      }
    });

    // Cleanup old previews
    Object.keys(previews).forEach((id) => {
      if (!files.find((f) => f.id === id)) {
        URL.revokeObjectURL(previews[id]);
      }
    });
  }, [files]);

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return `"${file.name}": Only PDF, JPG, and PNG files are accepted`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return `"${file.name}": File size must be less than 10MB`;
    }
    return null;
  };

  const realUpload = async (
    file: File,
    fileId: string
  ): Promise<UploadedFile | null> => {
    try {
      // Show progress animation
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress = Math.min(progress + 10, 90);
        setUploadingFiles((prev) =>
          prev.map((f) => (f.id === fileId ? { ...f, progress } : f))
        );
      }, 100);

      // Perform actual upload
      const storedFile = await uploadFile(file);

      clearInterval(progressInterval);

      // Show completion
      setUploadingFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, progress: 100, status: "success" } : f
        )
      );

      await new Promise((resolve) => setTimeout(resolve, 300));
      setUploadingFiles((prev) => prev.filter((f) => f.id !== fileId));

      return {
        id: storedFile.id,
        name: storedFile.name,
        size: storedFile.size,
        type: storedFile.type,
        path: storedFile.path,
        url: storedFile.url,
      };
    } catch (error) {
      console.error("Upload failed:", error);
      setUploadingFiles((prev) =>
        prev.map((f) =>
          f.id === fileId
            ? {
                ...f,
                status: "error",
                error: error instanceof Error ? error.message : "Upload failed",
              }
            : f
        )
      );
      toast.error(`Failed to upload ${file.name}`);
      return null;
    }
  };

  const handleFiles = useCallback(
    async (newFiles: FileList | null) => {
      if (!newFiles) return;
      setError(null);

      // Check total file limit
      const remainingSlots = MAX_FILES - files.length;
      if (remainingSlots <= 0) {
        setError(`Maximum ${MAX_FILES} files allowed`);
        return;
      }

      const filesToProcess = Array.from(newFiles).slice(0, remainingSlots);
      const errors: string[] = [];
      const validFiles: { file: File; id: string }[] = [];

      filesToProcess.forEach((file) => {
        const validationError = validateFile(file);
        if (validationError) {
          errors.push(validationError);
        } else {
          // Check for duplicates
          const isDuplicate = files.some(
            (f) => f.name === file.name && f.size === file.size
          );
          if (!isDuplicate) {
            validFiles.push({
              file,
              id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            });
          }
        }
      });

      if (errors.length > 0) {
        setError(errors.join(". "));
      }

      // Add to uploading state and simulate upload
      if (validFiles.length > 0) {
        const uploadingEntries: UploadingFile[] = validFiles.map(({ file, id }) => ({
          id,
          name: file.name,
          progress: 0,
          status: "uploading" as const,
        }));

        setUploadingFiles((prev) => [...prev, ...uploadingEntries]);

        // Process uploads to real storage
        const uploadedFiles: UploadedFile[] = [];
        for (const { file, id } of validFiles) {
          const result = await realUpload(file, id);
          if (result) {
            uploadedFiles.push(result);
          }
        }

        if (uploadedFiles.length > 0) {
          onFilesChange([...files, ...uploadedFiles]);
          toast.success(`${uploadedFiles.length} file(s) uploaded successfully`);
        }
      }
    },
    [files, onFilesChange]
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removeFile = async (id: string) => {
    const fileToRemove = files.find((f) => f.id === id);
    
    // Delete from storage if it has a path
    if (fileToRemove?.path) {
      try {
        await deleteFile(fileToRemove.path);
      } catch (error) {
        console.error("Failed to delete from storage:", error);
        // Continue with local removal even if storage delete fails
      }
    }
    
    onFilesChange(files.filter((f) => f.id !== id));
    setPreviews((prev) => {
      const newPreviews = { ...prev };
      delete newPreviews[id];
      return newPreviews;
    });
    setError(null);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) {
      return <ImageIcon className="w-5 h-5 text-primary" />;
    }
    return <FileText className="w-5 h-5 text-primary" />;
  };

  const isAtLimit = files.length >= MAX_FILES;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground">Medical Records</h2>
        <p className="text-muted-foreground mt-1">
          Upload your pet's veterinary documents
        </p>
      </div>

      <div className="max-w-xl mx-auto space-y-6">
        {/* Upload Area */}
        <motion.div
          initial={false}
          animate={{
            borderColor: dragActive
              ? "hsl(var(--primary))"
              : error
              ? "hsl(var(--destructive))"
              : "hsl(var(--border))",
            backgroundColor: dragActive
              ? "hsl(var(--primary) / 0.05)"
              : "transparent",
          }}
          className={cn(
            "relative border-2 border-dashed rounded-xl p-8 text-center transition-all",
            isAtLimit && "opacity-50 pointer-events-none"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            id="file-upload"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept=".pdf,.jpg,.jpeg,.png"
            multiple
            disabled={isAtLimit}
            onChange={(e) => handleFiles(e.target.files)}
          />

          <AnimatePresence mode="wait">
            {dragActive ? (
              <motion.div
                key="drag-active"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto">
                  <Upload className="w-8 h-8 text-primary animate-bounce" />
                </div>
                <p className="text-primary font-semibold text-lg">
                  Drop files here!
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="default"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                  <Upload className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-foreground font-medium">
                    Drag & drop files here, or{" "}
                    <span className="text-primary underline cursor-pointer">
                      browse
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    PDF, JPG, or PNG • Max 10MB each • Up to {MAX_FILES} files
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* File Counter */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {files.length} of {MAX_FILES} files uploaded
          </span>
          {files.length > 0 && (
            <span className="text-muted-foreground">
              Total: {formatFileSize(files.reduce((acc, f) => acc + f.size, 0))}
            </span>
          )}
        </div>

        {/* Uploading Files */}
        <AnimatePresence>
          {uploadingFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              {uploadingFiles.map((file) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                >
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {file.name}
                    </p>
                    <Progress value={file.progress} className="h-1 mt-1" />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {Math.round(file.progress)}%
                  </span>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Uploaded Files */}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              <p className="text-sm font-medium text-foreground">
                Uploaded Files
              </p>
              <div className="grid gap-2">
                {files.map((file, index) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className="group flex items-center gap-3 p-3 bg-card rounded-lg border border-border hover:border-primary/30 transition-colors"
                  >
                    {/* Preview or Icon */}
                    <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-muted flex items-center justify-center">
                      {file.type.startsWith("image/") && previews[file.id] ? (
                        <img
                          src={previews[file.id]}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      ) : file.type === "application/pdf" ? (
                        <FileText className="w-6 h-6 text-destructive" />
                      ) : (
                        getFileIcon(file.type)
                      )}
                    </div>

                    {/* File Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {file.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          {formatFileSize(file.size)}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground" />
                        <span className="text-xs text-muted-foreground uppercase">
                          {file.type.split("/")[1]}
                        </span>
                      </div>
                    </div>

                    {/* Success Icon */}
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0" />

                    {/* Remove Button */}
                    <Button aria-label="Remove file"
                      variant="ghost"
                      size="icon"
                      className="flex-shrink-0 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                      onClick={() => removeFile(file.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instructions */}
        <div className="bg-muted/50 rounded-xl p-4">
          <p className="text-sm font-medium text-foreground mb-2">
            Please upload the following documents:
          </p>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              Rabies vaccination certificate
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              Complete vaccination history
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              Recent health examination records
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              Any existing health certificates
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              Microchip implantation certificate (if available)
            </li>
          </ul>
        </div>

        {files.length === 0 && uploadingFiles.length === 0 && (
          <p className="text-center text-sm text-muted-foreground">
            No files uploaded yet. You can still submit and upload documents
            later.
          </p>
        )}
      </div>
    </div>
  );
};

export default DocumentUploadStep;
