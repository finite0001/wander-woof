-- Create storage bucket for medical documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('medical-documents', 'medical-documents', false);

-- Allow anyone to upload files (for demo - in production, use authenticated users)
CREATE POLICY "Anyone can upload medical documents"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'medical-documents');

-- Allow anyone to read their uploaded files
CREATE POLICY "Anyone can view medical documents"
ON storage.objects
FOR SELECT
USING (bucket_id = 'medical-documents');

-- Allow anyone to delete their uploaded files
CREATE POLICY "Anyone can delete medical documents"
ON storage.objects
FOR DELETE
USING (bucket_id = 'medical-documents');