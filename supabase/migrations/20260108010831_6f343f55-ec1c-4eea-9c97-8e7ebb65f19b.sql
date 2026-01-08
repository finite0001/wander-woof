-- Add origin address and travel details fields to submissions table
ALTER TABLE public.submissions
ADD COLUMN IF NOT EXISTS origin_address text,
ADD COLUMN IF NOT EXISTS destination_address text,
ADD COLUMN IF NOT EXISTS travel_mode text,
ADD COLUMN IF NOT EXISTS is_direct_flight boolean DEFAULT true;

-- Add comment for context
COMMENT ON COLUMN public.submissions.origin_address IS 'Origin address where pet is departing from';
COMMENT ON COLUMN public.submissions.destination_address IS 'Full destination address for arrival';
COMMENT ON COLUMN public.submissions.travel_mode IS 'Mode of travel: air, ground, sea';
COMMENT ON COLUMN public.submissions.is_direct_flight IS 'Whether the flight is direct or has layovers';