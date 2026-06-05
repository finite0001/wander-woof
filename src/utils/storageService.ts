import { supabase } from "@/integrations/supabase/client";

const BUCKET_NAME = "medical-documents";

export interface StoredFile {
  id: string;
  name: string;
  size: number;
  type: string;
  path: string;
  url: string;
}

/**
 * Upload a file to Supabase Storage
 */
export async function uploadFile(
  file: File,
  submissionId?: string
): Promise<StoredFile> {
  const fileId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const fileExtension = file.name.split(".").pop() || "";

  // Pre-submission uploads are namespaced under the uploader's user id so that
  // storage RLS can scope them to the owner (see the secure_medical_documents
  // migration). Uploads therefore require an authenticated session.
  let folder = submissionId;
  if (!folder) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error("You must be signed in to upload documents.");
    }
    folder = `pending/${user.id}`;
  }
  const filePath = `${folder}/${fileId}.${fileExtension}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    console.error("Upload error:", error);
    throw new Error(`Failed to upload ${file.name}: ${error.message}`);
  }

  return {
    id: fileId,
    name: file.name,
    size: file.size,
    type: file.type,
    path: data.path,
    url: "", // URLs are generated on-demand via getSignedUrls to avoid expiration
  };
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFile(path: string): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([path]);

  if (error) {
    console.error("Delete error:", error);
    throw new Error(`Failed to delete file: ${error.message}`);
  }
}

/**
 * Move files from pending folder to submission folder
 */
export async function moveFilesToSubmission(
  filePaths: string[],
  submissionId: string
): Promise<StoredFile[]> {
  const movedFiles: StoredFile[] = [];

  for (const oldPath of filePaths) {
    const fileName = oldPath.split("/").pop() || "";
    const newPath = `${submissionId}/${fileName}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .move(oldPath, newPath);

    if (error) {
      console.error("Move error:", error);
      // Continue with other files even if one fails
      continue;
    }

    const { data: urlData } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(newPath, 3600);

    movedFiles.push({
      id: fileName.split(".")[0],
      name: fileName,
      size: 0, // Size not available after move
      type: "",
      path: newPath,
      url: urlData?.signedUrl || "",
    });
  }

  return movedFiles;
}

/**
 * Get signed URLs for files
 */
export async function getSignedUrls(
  paths: string[]
): Promise<Record<string, string>> {
  const urls: Record<string, string> = {};

  for (const path of paths) {
    const { data } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(path, 3600);

    if (data?.signedUrl) {
      urls[path] = data.signedUrl;
    }
  }

  return urls;
}

/**
 * Download file as base64 for AI processing
 */
export async function downloadFileAsBase64(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .download(path);

  if (error || !data) {
    throw new Error(`Failed to download file: ${error?.message}`);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(data);
  });
}
