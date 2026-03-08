
-- Replace permissive INSERT policy with one that only allows SECURITY DEFINER functions
DROP POLICY "System can insert notifications" ON public.notifications;

-- Only admins can manually insert notifications; triggers use SECURITY DEFINER
CREATE POLICY "Admins can insert notifications"
ON public.notifications FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
