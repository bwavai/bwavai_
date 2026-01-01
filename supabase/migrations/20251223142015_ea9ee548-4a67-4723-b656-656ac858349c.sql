-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  company_name TEXT,
  avatar_url TEXT,
  plan TEXT DEFAULT 'starter',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create voice_projects table
CREATE TABLE public.voice_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  language TEXT DEFAULT 'en-US',
  voice_type TEXT DEFAULT 'professional',
  status TEXT DEFAULT 'active',
  audio_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.voice_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own projects"
ON public.voice_projects FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own projects"
ON public.voice_projects FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
ON public.voice_projects FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
ON public.voice_projects FOR DELETE
USING (auth.uid() = user_id);

-- Create voice_audio table for generated audio files
CREATE TABLE public.voice_audio (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  project_id UUID REFERENCES public.voice_projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  script TEXT NOT NULL,
  language TEXT DEFAULT 'en-US',
  voice_style TEXT DEFAULT 'professional',
  duration_seconds NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'pending',
  audio_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.voice_audio ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own audio"
ON public.voice_audio FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own audio"
ON public.voice_audio FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own audio"
ON public.voice_audio FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own audio"
ON public.voice_audio FOR DELETE
USING (auth.uid() = user_id);

-- Create call_flows table
CREATE TABLE public.call_flows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  flow_type TEXT DEFAULT 'ivr',
  nodes JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT false,
  calls_handled INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.call_flows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own call flows"
ON public.call_flows FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own call flows"
ON public.call_flows FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own call flows"
ON public.call_flows FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own call flows"
ON public.call_flows FOR DELETE
USING (auth.uid() = user_id);

-- Create analytics_events table
CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own analytics"
ON public.analytics_events FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own analytics"
ON public.analytics_events FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'full_name');
  RETURN new;
END;
$$;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_voice_projects_updated_at
  BEFORE UPDATE ON public.voice_projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_call_flows_updated_at
  BEFORE UPDATE ON public.call_flows
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();