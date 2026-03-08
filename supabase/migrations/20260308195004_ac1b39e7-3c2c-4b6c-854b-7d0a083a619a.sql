
-- 1. Notifications table
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  link text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
ON public.notifications FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
ON public.notifications FOR INSERT
WITH CHECK (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- 2. Profiles INSERT policy (handle_new_user trigger does the insert as SECURITY DEFINER, but allow manual insert too)
CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 3. Auto-create ticket on new submission
CREATE OR REPLACE FUNCTION public.auto_create_ticket_on_submission()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.tickets (
    submission_id,
    status,
    ticket_type,
    client_name,
    client_email,
    pet_name,
    destination_country,
    travel_date,
    priority,
    notes
  ) VALUES (
    NEW.id,
    'OPEN',
    'HEALTH_CERT',
    NEW.owner_name,
    NEW.owner_email,
    NEW.pet_name,
    NEW.destination_country,
    NEW.travel_date,
    'NORMAL',
    'Auto-created from submission ' || NEW.id
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_submission_created
  AFTER INSERT ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_create_ticket_on_submission();

-- 4. Auto-create notification when submission status changes
CREATE OR REPLACE FUNCTION public.notify_on_submission_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.owner_user_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, body, link)
    VALUES (
      NEW.owner_user_id,
      'Submission Status Updated',
      'Your submission for ' || NEW.pet_name || ' has been updated to ' || NEW.status || '.',
      '/my-submissions'
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_submission_status_change
  AFTER UPDATE ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_submission_status_change();

-- 5. Auto-create notification when a non-internal message is sent to client
CREATE OR REPLACE FUNCTION public.notify_on_new_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_client_id uuid;
BEGIN
  IF NEW.sender_type = 'STAFF' AND NOT NEW.is_internal THEN
    SELECT client_id INTO v_client_id FROM public.conversations WHERE id = NEW.conversation_id;
    IF v_client_id IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, title, body, link)
      VALUES (
        v_client_id,
        'New Message',
        'You have a new message regarding your submission.',
        '/my-submissions'
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_new_message();
