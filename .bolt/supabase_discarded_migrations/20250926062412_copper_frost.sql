/*
  # Create Tender Tracking Database Schema

  1. New Tables
    - `buckets`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `color` (text, default blue)
      - `is_default` (boolean, default false)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `tasks`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `assigned_to` (text, default 'Unassigned')
      - `start_date` (date, not null)
      - `end_date` (date, not null)
      - `priority` (enum: Low, Medium, High, Critical)
      - `fee` (text)
      - `outcome` (enum: Awarded, Panel, Pending, Re-Advertised, Cancelled, Unsuccessful)
      - `percent_complete` (integer, 0-100)
      - `bucket_id` (uuid, foreign key to buckets)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `checklist_items`
      - `id` (uuid, primary key)
      - `task_id` (uuid, foreign key to tasks)
      - `text` (text, not null)
      - `completed` (boolean, default false)
      - `created_at` (timestamp)
    
    - `comments`
      - `id` (uuid, primary key)
      - `task_id` (uuid, foreign key to tasks)
      - `text` (text, not null)
      - `username` (text, default 'Anonymous')
      - `timestamp` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (demo purposes)

  3. Sample Data
    - Default workflow buckets
    - Sample tasks with realistic tender data
    - Checklist items and comments
*/

-- Create custom types for enums
CREATE TYPE priority_level AS ENUM ('Low', 'Medium', 'High', 'Critical');
CREATE TYPE task_outcome AS ENUM ('Awarded', 'Panel', 'Pending', 'Re-Advertised', 'Cancelled', 'Unsuccessful');

-- Create buckets table
CREATE TABLE IF NOT EXISTS buckets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  color text DEFAULT '#3b82f6',
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  assigned_to text DEFAULT 'Unassigned',
  start_date date NOT NULL,
  end_date date NOT NULL,
  priority priority_level DEFAULT 'Medium',
  fee text DEFAULT '',
  outcome task_outcome DEFAULT 'Pending',
  percent_complete integer DEFAULT 0 CHECK (percent_complete >= 0 AND percent_complete <= 100),
  bucket_id uuid REFERENCES buckets(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create checklist_items table
CREATE TABLE IF NOT EXISTS checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  text text NOT NULL,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  text text NOT NULL,
  username text DEFAULT 'Anonymous',
  timestamp timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_bucket_id ON tasks(bucket_id);
CREATE INDEX IF NOT EXISTS idx_tasks_outcome ON tasks(outcome);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_checklist_items_task_id ON checklist_items(task_id);
CREATE INDEX IF NOT EXISTS idx_comments_task_id ON comments(task_id);

-- Enable Row Level Security
ALTER TABLE buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (demo purposes)
CREATE POLICY "Public access to buckets" ON buckets FOR ALL USING (true);
CREATE POLICY "Public access to tasks" ON tasks FOR ALL USING (true);
CREATE POLICY "Public access to checklist_items" ON checklist_items FOR ALL USING (true);
CREATE POLICY "Public access to comments" ON comments FOR ALL USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_buckets_updated_at BEFORE UPDATE ON buckets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default buckets
INSERT INTO buckets (name, color, is_default) VALUES
  ('Advert & Kick-Off Meeting', '#3b82f6', true),
  ('Tender Submit', '#059669', true),
  ('Review & Analysis', '#dc2626', true),
  ('Final Decision', '#7c3aed', true)
ON CONFLICT DO NOTHING;

-- Insert sample tasks
DO $$
DECLARE
  bucket1_id uuid;
  bucket2_id uuid;
  bucket3_id uuid;
  bucket4_id uuid;
  task1_id uuid;
  task2_id uuid;
  task3_id uuid;
BEGIN
  -- Get bucket IDs
  SELECT id INTO bucket1_id FROM buckets WHERE name = 'Advert & Kick-Off Meeting';
  SELECT id INTO bucket2_id FROM buckets WHERE name = 'Tender Submit';
  SELECT id INTO bucket3_id FROM buckets WHERE name = 'Review & Analysis';
  SELECT id INTO bucket4_id FROM buckets WHERE name = 'Final Decision';

  -- Insert sample tasks
  INSERT INTO tasks (name, assigned_to, start_date, end_date, priority, fee, outcome, percent_complete, bucket_id)
  VALUES 
    ('Client Requirements Analysis', 'Sarah Johnson', '2024-01-15', '2024-01-25', 'High', '15%', 'Pending', 75, bucket1_id)
  RETURNING id INTO task1_id;

  INSERT INTO tasks (name, assigned_to, start_date, end_date, priority, fee, outcome, percent_complete, bucket_id)
  VALUES 
    ('Technical Documentation', 'Mike Davis', '2024-01-20', '2024-02-05', 'Medium', 'R25,000', 'Panel', 50, bucket2_id)
  RETURNING id INTO task2_id;

  INSERT INTO tasks (name, assigned_to, start_date, end_date, priority, fee, outcome, percent_complete, bucket_id)
  VALUES 
    ('Quality Assurance Testing', 'Emma Wilson', '2024-01-10', '2024-01-20', 'Critical', '12%', 'Awarded', 100, bucket4_id)
  RETURNING id INTO task3_id;

  -- Insert checklist items for task 1
  INSERT INTO checklist_items (task_id, text, completed) VALUES
    (task1_id, 'Gather initial requirements', true),
    (task1_id, 'Stakeholder interviews', true),
    (task1_id, 'Documentation review', true),
    (task1_id, 'Final requirements document', false);

  -- Insert checklist items for task 2
  INSERT INTO checklist_items (task_id, text, completed) VALUES
    (task2_id, 'Technical specifications', true),
    (task2_id, 'Architecture diagrams', false);

  -- Insert checklist items for task 3
  INSERT INTO checklist_items (task_id, text, completed) VALUES
    (task3_id, 'Test plan creation', true),
    (task3_id, 'Automated tests setup', true),
    (task3_id, 'Manual testing completion', true);

  -- Insert comments
  INSERT INTO comments (task_id, text, username, timestamp) VALUES
    (task1_id, 'Initial meeting went well. Stakeholders are aligned.', 'Sarah Johnson', '2024-01-15 15:30:00'),
    (task1_id, 'Need to schedule follow-up with technical team.', 'Mike Davis', '2024-01-16 10:15:00'),
    (task3_id, 'All tests passing successfully!', 'Emma Wilson', '2024-01-20 17:00:00');

END $$;