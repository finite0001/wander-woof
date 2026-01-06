-- Create table to store information request history
CREATE TABLE public.information_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id text NOT NULL,
  requested_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  requested_items text[] NOT NULL,
  additional_message text,
  sent_to_email text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.information_requests ENABLE ROW LEVEL SECURITY;

-- Create policies - only admins can manage information requests
CREATE POLICY "Admins can view information requests"
ON public.information_requests
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can create information requests"
ON public.information_requests
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete information requests"
ON public.information_requests
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create index for faster lookups by submission
CREATE INDEX idx_information_requests_submission_id ON public.information_requests(submission_id);
CREATE INDEX idx_information_requests_created_at ON public.information_requests(created_at DESC);