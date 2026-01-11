-- Add column to store verified document IDs for each submission
ALTER TABLE public.submissions
ADD COLUMN verified_document_ids text[] NOT NULL DEFAULT '{}'::text[];