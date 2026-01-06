-- Create enum for submission status
CREATE TYPE public.submission_status AS ENUM ('new', 'in_review', 'completed');
CREATE TYPE public.processing_status AS ENUM ('idle', 'processing', 'complete', 'error');

-- Create submissions table
CREATE TABLE public.submissions (
  id TEXT PRIMARY KEY,
  
  -- Pet information
  pet_name TEXT NOT NULL,
  pet_species TEXT NOT NULL CHECK (pet_species IN ('Dog', 'Cat', 'Ferret')),
  pet_breed TEXT NOT NULL,
  date_of_birth TIMESTAMP WITH TIME ZONE NOT NULL,
  sex TEXT NOT NULL CHECK (sex IN ('Male', 'Female')),
  is_neutered BOOLEAN NOT NULL DEFAULT false,
  microchip_number TEXT NOT NULL,
  microchip_date TIMESTAMP WITH TIME ZONE NOT NULL,
  
  -- Owner information
  owner_name TEXT NOT NULL,
  owner_email TEXT NOT NULL,
  owner_phone TEXT NOT NULL,
  owner_address TEXT NOT NULL,
  
  -- Travel information
  destination_country TEXT NOT NULL,
  travel_date TIMESTAMP WITH TIME ZONE NOT NULL,
  travel_purpose TEXT,
  
  -- File metadata (stored as JSONB array)
  uploaded_files JSONB NOT NULL DEFAULT '[]'::jsonb,
  
  -- Status
  status public.submission_status NOT NULL DEFAULT 'new',
  processing_status public.processing_status NOT NULL DEFAULT 'idle',
  
  -- Extracted medical data from AI (stored as JSONB)
  extracted_data JSONB,
  
  -- Notes from reviewer
  notes TEXT[] NOT NULL DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Anyone can insert submissions (public intake form)
CREATE POLICY "Anyone can create submissions"
ON public.submissions
FOR INSERT
WITH CHECK (true);

-- Anyone can read submissions (for demo - in production, restrict to authenticated users)
CREATE POLICY "Anyone can view submissions"
ON public.submissions
FOR SELECT
USING (true);

-- Anyone can update submissions (for demo - in production, restrict to admin)
CREATE POLICY "Anyone can update submissions"
ON public.submissions
FOR UPDATE
USING (true);

-- Anyone can delete submissions (for demo - in production, restrict to admin)
CREATE POLICY "Anyone can delete submissions"
ON public.submissions
FOR DELETE
USING (true);

-- Create function to auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_submissions_updated_at
BEFORE UPDATE ON public.submissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for common queries
CREATE INDEX idx_submissions_status ON public.submissions(status);
CREATE INDEX idx_submissions_created_at ON public.submissions(created_at DESC);
CREATE INDEX idx_submissions_travel_date ON public.submissions(travel_date);