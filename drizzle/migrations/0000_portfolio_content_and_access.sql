CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE POLICY roles_read_own ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY roles_admin_manage ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.projects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 200), description text NOT NULL CHECK (length(description) <= 5000), image_url text, tags text[] NOT NULL DEFAULT '{}', case_study_url text, live_url text, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY projects_public_read ON public.projects FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY projects_admin_insert ON public.projects FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY projects_admin_update ON public.projects FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY projects_admin_delete ON public.projects FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.skills (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100), category text NOT NULL CHECK (category IN ('Design','Development')), level integer NOT NULL CHECK (level BETWEEN 0 AND 100), sort_order integer NOT NULL DEFAULT 0);
GRANT SELECT ON public.skills TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skills TO authenticated;
GRANT ALL ON public.skills TO service_role;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY skills_public_read ON public.skills FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY skills_admin_insert ON public.skills FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY skills_admin_update ON public.skills FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY skills_admin_delete ON public.skills FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.testimonials (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100), role text NOT NULL CHECK (length(role) <= 200), message text NOT NULL CHECK (length(trim(message)) BETWEEN 1 AND 5000), avatar_url text, sort_order integer NOT NULL DEFAULT 0);
GRANT SELECT ON public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY testimonials_public_read ON public.testimonials FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY testimonials_admin_insert ON public.testimonials FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY testimonials_admin_update ON public.testimonials FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY testimonials_admin_delete ON public.testimonials FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100), email text NOT NULL CHECK (length(email) <= 255 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'), message text NOT NULL CHECK (length(trim(message)) BETWEEN 1 AND 1000), created_at timestamptz NOT NULL DEFAULT now());
GRANT INSERT ON public.messages TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY messages_public_insert ON public.messages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY messages_admin_read ON public.messages FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY messages_admin_update ON public.messages FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY messages_admin_delete ON public.messages FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.projects (title, description, tags, created_at) VALUES
('Nebula Dashboard','Analytics platform with real-time 3D visualizations.',ARRAY['React','WebGL'],'2026-11-23T00:00:01Z'),
('Pulse Commerce','Headless storefront serving 1M+ monthly users.',ARRAY['React','WebGL'],'2026-11-23T00:00:02Z'),
('Orbit AI','Conversational assistant for creative teams.',ARRAY['React','WebGL'],'2026-11-23T00:00:03Z'),
('Flux Studio','Generative design tool built on WebGL.',ARRAY['React','WebGL'],'2026-11-23T00:00:04Z'),
('Halo Banking','Mobile banking app redesign with a full design system.',ARRAY['React','WebGL'],'2026-11-23T00:00:05Z'),
('Vista Travel','Booking platform with research-led UX and Supabase backend.',ARRAY['React','WebGL'],'2026-11-23T00:00:06Z');
INSERT INTO public.skills (name, category, level, sort_order) VALUES ('Figma','Design',70,0),('Wireframing','Design',77,1),('Prototyping','Design',84,2),('User Research','Design',91,3),('Design Systems','Design',70,4),('React','Development',70,0),('Next.js','Development',77,1),('Tailwind CSS','Development',84,2),('Node.js','Development',91,3),('Supabase','Development',70,4);
INSERT INTO public.testimonials (name, role, message, sort_order) VALUES ('Sarah Chen','CEO, Lumen','M Shahid delivered beyond expectations — fast, thoughtful and incredibly detail-oriented. A true partner.',0),('Marcus Wright','CTO, Vertex','M Shahid delivered beyond expectations — fast, thoughtful and incredibly detail-oriented. A true partner.',1),('Priya Nair','Design Lead, Arc','M Shahid delivered beyond expectations — fast, thoughtful and incredibly detail-oriented. A true partner.',2);