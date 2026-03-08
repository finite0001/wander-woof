
-- Drop and recreate triggers to ensure they exist correctly
DROP TRIGGER IF EXISTS on_submission_created ON public.submissions;
DROP TRIGGER IF EXISTS on_submission_status_change ON public.submissions;
DROP TRIGGER IF EXISTS on_new_message ON public.messages;

CREATE TRIGGER on_submission_created
  AFTER INSERT ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_create_ticket_on_submission();

CREATE TRIGGER on_submission_status_change
  AFTER UPDATE ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_submission_status_change();

CREATE TRIGGER on_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_new_message();
