-- Create table for monitored regulation sources
CREATE TABLE public.regulation_sources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  country TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('official', 'aphis')),
  url TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  last_scraped_at TIMESTAMP WITH TIME ZONE,
  last_content_hash TEXT,
  last_content_summary TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for detected changes
CREATE TABLE public.regulation_changes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  source_id UUID NOT NULL REFERENCES public.regulation_sources(id) ON DELETE CASCADE,
  detected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  previous_hash TEXT,
  new_hash TEXT NOT NULL,
  change_summary TEXT NOT NULL,
  change_details TEXT,
  is_reviewed BOOLEAN NOT NULL DEFAULT false,
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.regulation_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regulation_changes ENABLE ROW LEVEL SECURITY;

-- Admin-only policies for regulation_sources
CREATE POLICY "Admins can view regulation sources"
  ON public.regulation_sources FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage regulation sources"
  ON public.regulation_sources FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Admin-only policies for regulation_changes
CREATE POLICY "Admins can view regulation changes"
  ON public.regulation_changes FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage regulation changes"
  ON public.regulation_changes FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Add indexes for performance
CREATE INDEX idx_regulation_sources_country ON public.regulation_sources(country);
CREATE INDEX idx_regulation_sources_active ON public.regulation_sources(is_active);
CREATE INDEX idx_regulation_changes_source ON public.regulation_changes(source_id);
CREATE INDEX idx_regulation_changes_reviewed ON public.regulation_changes(is_reviewed);

-- Trigger for updated_at
CREATE TRIGGER update_regulation_sources_updated_at
  BEFORE UPDATE ON public.regulation_sources
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();