-- Lock down the medical-documents storage bucket and the profiles UPDATE policy.
--
-- BEFORE: the bucket's three policies were `USING (bucket_id = 'medical-documents')`
-- with no TO clause (defaulting to TO public), so ANY anonymous visitor could
-- read, delete, or upload every customer's veterinary medical PDFs. The original
-- migration even noted "for demo - in production, use authenticated users".
--
-- AFTER: access is restricted to authenticated users and scoped to ownership:
--   * admins (via has_role) may access everything,
--   * a user may access their own pre-submission uploads under  pending/<uid>/...,
--   * a user may access files under a submission folder they own  <submissionId>/...
--
-- NOTE: pre-submission uploads are namespaced under the uploader's user id
-- (see src/utils/storageService.ts), which this policy relies on.

-- Drop the open "demo" policies.
DROP POLICY IF EXISTS "Anyone can upload medical documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view medical documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete medical documents" ON storage.objects;

-- Helper predicate (inlined per-policy): caller owns the object's folder, or is admin.
CREATE POLICY "Owners and admins can read medical documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'medical-documents' AND (
    public.has_role(auth.uid(), 'admin')
    OR (
      (storage.foldername(name))[1] = 'pending'
      AND (storage.foldername(name))[2] = auth.uid()::text
    )
    OR EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = (storage.foldername(name))[1]
        AND s.owner_user_id = auth.uid()
    )
  )
);

CREATE POLICY "Owners and admins can upload medical documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'medical-documents' AND (
    public.has_role(auth.uid(), 'admin')
    OR (
      (storage.foldername(name))[1] = 'pending'
      AND (storage.foldername(name))[2] = auth.uid()::text
    )
    OR EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = (storage.foldername(name))[1]
        AND s.owner_user_id = auth.uid()
    )
  )
);

CREATE POLICY "Owners and admins can update medical documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'medical-documents' AND (
    public.has_role(auth.uid(), 'admin')
    OR (
      (storage.foldername(name))[1] = 'pending'
      AND (storage.foldername(name))[2] = auth.uid()::text
    )
    OR EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = (storage.foldername(name))[1]
        AND s.owner_user_id = auth.uid()
    )
  )
);

CREATE POLICY "Owners and admins can delete medical documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'medical-documents' AND (
    public.has_role(auth.uid(), 'admin')
    OR (
      (storage.foldername(name))[1] = 'pending'
      AND (storage.foldername(name))[2] = auth.uid()::text
    )
    OR EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = (storage.foldername(name))[1]
        AND s.owner_user_id = auth.uid()
    )
  )
);

-- profiles UPDATE was missing a WITH CHECK, so a user could (in principle)
-- repoint their row's user_id. Constrain the post-update row to the caller.
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
