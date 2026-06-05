DROP POLICY IF EXISTS "Anyone can upload medical documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view medical documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete medical documents" ON storage.objects;
DROP POLICY IF EXISTS "Owners and admins can read medical documents" ON storage.objects;
DROP POLICY IF EXISTS "Owners and admins can upload medical documents" ON storage.objects;
DROP POLICY IF EXISTS "Owners and admins can update medical documents" ON storage.objects;
DROP POLICY IF EXISTS "Owners and admins can delete medical documents" ON storage.objects;

CREATE POLICY "Owners and admins can read medical documents"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'medical-documents' AND (
    public.has_role(auth.uid(), 'admin')
    OR ((storage.foldername(name))[1] = 'pending' AND (storage.foldername(name))[2] = auth.uid()::text)
    OR EXISTS (SELECT 1 FROM public.submissions s WHERE s.id = (storage.foldername(name))[1] AND s.owner_user_id = auth.uid())
  )
);

CREATE POLICY "Owners and admins can upload medical documents"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'medical-documents' AND (
    public.has_role(auth.uid(), 'admin')
    OR ((storage.foldername(name))[1] = 'pending' AND (storage.foldername(name))[2] = auth.uid()::text)
    OR EXISTS (SELECT 1 FROM public.submissions s WHERE s.id = (storage.foldername(name))[1] AND s.owner_user_id = auth.uid())
  )
);

CREATE POLICY "Owners and admins can update medical documents"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'medical-documents' AND (
    public.has_role(auth.uid(), 'admin')
    OR ((storage.foldername(name))[1] = 'pending' AND (storage.foldername(name))[2] = auth.uid()::text)
    OR EXISTS (SELECT 1 FROM public.submissions s WHERE s.id = (storage.foldername(name))[1] AND s.owner_user_id = auth.uid())
  )
);

CREATE POLICY "Owners and admins can delete medical documents"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'medical-documents' AND (
    public.has_role(auth.uid(), 'admin')
    OR ((storage.foldername(name))[1] = 'pending' AND (storage.foldername(name))[2] = auth.uid()::text)
    OR EXISTS (SELECT 1 FROM public.submissions s WHERE s.id = (storage.foldername(name))[1] AND s.owner_user_id = auth.uid())
  )
);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);