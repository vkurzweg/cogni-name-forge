-- Create enum for system roles
CREATE TYPE public.app_role AS ENUM ('submitter', 'reviewer', 'admin');

-- Create user_roles table
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to get user roles
CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id UUID)
RETURNS app_role[]
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT ARRAY_AGG(role)
  FROM public.user_roles
  WHERE user_id = _user_id
$$;

-- RLS policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Update profiles table to include default role assignment
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Assign default 'submitter' role to new users
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, 'submitter');
  
  RETURN NEW;
END;
$$;

-- Create trigger to auto-assign default role
CREATE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_profile();

-- Update RLS policies for submissions to respect reviewer permissions
DROP POLICY IF EXISTS "Users can view all submissions" ON public.submissions;
CREATE POLICY "Submitters can view their own submissions, reviewers can view all"
ON public.submissions
FOR SELECT
USING (
  auth.uid() = user_id OR 
  public.has_role(auth.uid(), 'reviewer') OR 
  public.has_role(auth.uid(), 'admin')
);

-- Update RLS policies for reviews to be reviewer-only
DROP POLICY IF EXISTS "Authenticated users can create reviews" ON public.reviews;
CREATE POLICY "Only reviewers can create reviews"
ON public.reviews
FOR INSERT
WITH CHECK (
  auth.uid() = reviewer_id AND (
    public.has_role(auth.uid(), 'reviewer') OR 
    public.has_role(auth.uid(), 'admin')
  )
);

-- Add indexes for better performance
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_role ON public.user_roles(role);

-- Add CSV export fields to approved names for better data export
ALTER TABLE public.approved_names 
ADD COLUMN IF NOT EXISTS budget_range TEXT,
ADD COLUMN IF NOT EXISTS launch_timeline TEXT,
ADD COLUMN IF NOT EXISTS created_by_name TEXT;