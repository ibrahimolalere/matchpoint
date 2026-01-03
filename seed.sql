
-- SEED DATA

-- Insert Talent
INSERT INTO profiles (id, role, full_name, headline, skills, avatar_url) VALUES 
('00000000-0000-0000-0000-000000000001', 'talent', 'Jordan Lee', 'Fullstack Architect', ARRAY['React', 'Go', 'AWS'], 'https://i.pravatar.cc/150?u=jordan'),
('00000000-0000-0000-0000-000000000002', 'talent', 'Sarah Chen', 'Product Lead', ARRAY['Strategy', 'Agile', 'Roadmapping'], 'https://i.pravatar.cc/150?u=sarah');

-- Insert Partners (create profiles first)
INSERT INTO profiles (id, role, full_name, headline, bio, avatar_url) VALUES 
('00000000-0000-0000-0000-000000000003', 'partner', 'MatchPoint Tech', 'Recruiter at MatchPoint', 'We are hiring!', 'https://i.pravatar.cc/150?u=tech'),
('00000000-0000-0000-0000-000000000004', 'partner', 'Vibe Studio', 'Creative Director', 'Design agency.', 'https://i.pravatar.cc/150?u=vibe');

-- Insert Jobs (linked to Partners)
INSERT INTO jobs (id, partner_id, title, company_name, salary_range, location_type, description, tags) VALUES
('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000003', 'Senior AI Engineer', 'MatchPoint Tech', '$160k - $220k', 'remote', 'Build the future of recruiting.', ARRAY['Python', 'PyTorch', 'Next.js']),
('00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000004', 'Lead UI Designer', 'Vibe Studio', '$120k - $160k', 'hybrid', 'Create stunning animations.', ARRAY['Figma', 'Animation', 'Prototyping']);
