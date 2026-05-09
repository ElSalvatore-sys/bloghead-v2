-- Migration: 022_fix_role_assignment
-- Only USER, ARTIST, VENUE may be self-assigned at signup.
-- ADMIN must be granted by an existing admin via a privileged server-side RPC.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  raw_role TEXT;
  user_role profile_role;
BEGIN
  raw_role := NEW.raw_user_meta_data->>'role';

  IF raw_role IN ('USER', 'ARTIST', 'VENUE') THEN
    user_role := raw_role::profile_role;
  ELSE
    user_role := 'USER'::profile_role;
  END IF;

  INSERT INTO public.profiles (id, email, first_name, last_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    user_role
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
