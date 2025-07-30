-- Create profiles table for additional user information
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  email TEXT NOT NULL,
  full_name TEXT,
  department TEXT,
  role TEXT DEFAULT 'employee',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create submissions table for name requests
CREATE TABLE public.submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  
  -- Product details
  product_name TEXT NOT NULL,
  product_description TEXT,
  product_category TEXT,
  target_audience TEXT,
  geographic_scope TEXT,
  product_type TEXT,
  launch_timeline TEXT,
  budget_range TEXT,
  competition_analysis TEXT,
  key_features TEXT,
  unique_value_proposition TEXT,
  brand_guidelines TEXT,
  trademark_considerations TEXT,
  domain_availability TEXT,
  social_media_availability TEXT,
  cultural_considerations TEXT,
  regulatory_requirements TEXT,
  stakeholder_preferences TEXT,
  previous_names_considered TEXT,
  naming_rationale TEXT,
  additional_notes TEXT,
  
  -- Request details
  priority_level TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'needs_revision')),
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reviews table for evaluation process
CREATE TABLE public.reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  submission_id UUID NOT NULL REFERENCES public.submissions(id),
  reviewer_id UUID NOT NULL,
  
  -- Review details
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'rejected', 'needs_revision')),
  feedback TEXT,
  suggested_changes TEXT,
  reviewer_notes TEXT,
  
  -- Edited product details (if reviewer makes changes)
  final_product_name TEXT,
  final_product_description TEXT,
  final_product_category TEXT,
  final_target_audience TEXT,
  final_geographic_scope TEXT,
  final_product_type TEXT,
  final_launch_timeline TEXT,
  final_budget_range TEXT,
  final_competition_analysis TEXT,
  final_key_features TEXT,
  final_unique_value_proposition TEXT,
  final_brand_guidelines TEXT,
  final_trademark_considerations TEXT,
  final_domain_availability TEXT,
  final_social_media_availability TEXT,
  final_cultural_considerations TEXT,
  final_regulatory_requirements TEXT,
  final_stakeholder_preferences TEXT,
  final_previous_names_considered TEXT,
  final_naming_rationale TEXT,
  final_additional_notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create approved_names table for searchable database
CREATE TABLE public.approved_names (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  submission_id UUID NOT NULL REFERENCES public.submissions(id),
  review_id UUID NOT NULL REFERENCES public.reviews(id),
  
  -- Final approved details
  approved_name TEXT NOT NULL,
  product_description TEXT,
  category TEXT,
  target_audience TEXT,
  geographic_scope TEXT,
  launch_date DATE,
  department TEXT,
  approver_name TEXT,
  
  -- Search and metadata
  tags TEXT[],
  keywords TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approved_names ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (true);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Submissions policies
CREATE POLICY "Users can view all submissions" 
ON public.submissions 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create submissions" 
ON public.submissions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own submissions" 
ON public.submissions 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Reviews policies (assuming reviewers can review any submission)
CREATE POLICY "Users can view all reviews" 
ON public.reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can create reviews" 
ON public.reviews 
FOR INSERT 
WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Reviewers can update their own reviews" 
ON public.reviews 
FOR UPDATE 
USING (auth.uid() = reviewer_id);

-- Approved names policies (public read access)
CREATE POLICY "Everyone can view approved names" 
ON public.approved_names 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can create approved names" 
ON public.approved_names 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Create functions for updated_at timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_submissions_updated_at
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_submissions_user_id ON public.submissions(user_id);
CREATE INDEX idx_submissions_status ON public.submissions(status);
CREATE INDEX idx_reviews_submission_id ON public.reviews(submission_id);
CREATE INDEX idx_reviews_reviewer_id ON public.reviews(reviewer_id);
CREATE INDEX idx_approved_names_category ON public.approved_names(category);
CREATE INDEX idx_approved_names_keywords ON public.approved_names USING gin(to_tsvector('english', keywords));
CREATE INDEX idx_approved_names_tags ON public.approved_names USING gin(tags);