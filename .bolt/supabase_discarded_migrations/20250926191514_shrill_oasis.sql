/*
  # Task Management Database Schema

  1. New Tables
    - `buckets` - Workflow stages/categories for organizing tasks
      - `id` (uuid, primary key)
      - `name` (text, bucket name)
      - `color` (text, hex color code)
      - `position` (integer, display order)
      - `created_at` (timestamp)

    - `tasks` - Main task/tender records
      - `id` (uuid, primary key)
      - `title` (text, task name)
      - `description` (text, detailed description)
      - `assigned_to` (text, person responsible)
      - `start_date` (date, when task begins)
      - `due_date` (date, deadline)
      - `duration` (integer, calculated days, auto-updated)
      - `bucket_id` (uuid, foreign key to buckets)
      - `priority` (text, Low/Medium/High/Critical)
      - `fee` (text, cost or percentage)
      - `outcome` (text, Awarded/Panel/Pending/etc.)
      - `percent_complete` (integer, 0-100)
      - `follow_up_flag` (boolean, needs attention)
      - `created_at` (timestamp)
      - `updated_at` (timestamp, auto-updated)

    - `checklist_items` - Task sub-items for progress tracking
      - `id` (uuid, primary key)
      - `task_id` (uuid, foreign key to tasks)
      - `title` (text, checklist item description)
      - `completed` (boolean, completion status)
      - `position` (integer, display order)
      - `created_at` (timestamp)

    - `comments` - Communication history for tasks
      - `id` (uuid, primary key)
      - `task_id` (uuid, foreign key to tasks)
      - `content` (text, comment text)
      - `username` (text, author name)
      - `created_at` (timestamp)

    - `follow_ups` - Track tasks needing follow-up attention
      - `id` (uuid, primary key)
      - `task_id` (uuid, foreign key to tasks)
      - `created_at` (timestamp, when flagged)
      - `resolved_at` (timestamp, when resolved)

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (can be restricted later)

  3. Triggers & Functions
    - Auto-calculate task duration when dates change
    - Auto-update task progress based on checklist completion
    - Auto-update timestamps on record changes

  4. Sample Data
    - Default workflow buckets
    - Sample tasks with various states
    - Example checklist items and comments
*/

-- Create buckets table for organizing tasks
CREATE TABLE IF NOT EXISTS buckets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  color text DEFAULT '#3b82f6',
  position integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create main tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  assigned_to text DEFAULT '',
  start_date date,
  due_date date,
  duration integer, -- calculated field in days
  bucket_id uuid REFERENCES buckets(id) ON DELETE CASCADE,
  priority text DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
  fee text DEFAULT '',
  outcome text DEFAULT 'Pending' CHECK (outcome IN ('Awarded', 'Panel', 'Pending', 'Re-Advertised', 'Cancelled', 'Unsuccessful')),
  percent_complete integer DEFAULT 0 CHECK (percent_complete >= 0 AND percent_complete <= 100),
  follow_up_flag boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create checklist items table
CREATE TABLE IF NOT EXISTS checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  title text NOT NULL,
  completed boolean DEFAULT false,
  position integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  content text NOT NULL,
  username text NOT NULL DEFAULT 'User',
  created_at timestamptz DEFAULT now()
);

-- Create follow-ups tracking table
CREATE TABLE IF NOT EXISTS follow_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- Enable Row Level Security
ALTER TABLE buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (can be restricted later)
CREATE POLICY "Allow all operations on buckets"
  ON buckets FOR ALL
  TO public
  USING (true);

CREATE POLICY "Allow all operations on tasks"
  ON tasks FOR ALL
  TO public
  USING (true);

CREATE POLICY "Allow all operations on checklist_items"
  ON checklist_items FOR ALL
  TO public
  USING (true);

CREATE POLICY "Allow all operations on comments"
  ON comments FOR ALL
  TO public
  USING (true);

CREATE POLICY "Allow all operations on follow_ups"
  ON follow_ups FOR ALL
  TO public
  USING (true);

-- Function to calculate task duration
CREATE OR REPLACE FUNCTION update_task_duration()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.start_date IS NOT NULL AND NEW.due_date IS NOT NULL THEN
    NEW.duration = NEW.due_date - NEW.start_date + 1;
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update task progress based on checklist completion
CREATE OR REPLACE FUNCTION update_task_progress()
RETURNS TRIGGER AS $$
DECLARE
  total_items integer;
  completed_items integer;
  task_uuid uuid;
BEGIN
  -- Get task_id from the affected row
  IF TG_OP = 'DELETE' THEN
    task_uuid = OLD.task_id;
  ELSE
    task_uuid = NEW.task_id;
  END IF;

  -- Count total and completed checklist items
  SELECT COUNT(*), COUNT(*) FILTER (WHERE completed = true)
  INTO total_items, completed_items
  FROM checklist_items
  WHERE task_id = task_uuid;

  -- Update task progress
  IF total_items > 0 THEN
    UPDATE tasks
    SET percent_complete = ROUND((completed_items::float / total_items::float) * 100),
        updated_at = now()
    WHERE id = task_uuid;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER update_task_duration_trigger
  BEFORE INSERT OR UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_task_duration();

CREATE TRIGGER update_task_progress_trigger
  AFTER INSERT OR UPDATE OR DELETE ON checklist_items
  FOR EACH ROW
  EXECUTE FUNCTION update_task_progress();

-- Insert default buckets
INSERT INTO buckets (name, color, position) VALUES
  ('Advert & Kick-Off Meeting', '#3b82f6', 1),
  ('Tender Submit', '#059669', 2),
  ('Review & Analysis', '#dc2626', 3),
  ('Final Decision', '#7c3aed', 4)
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
  INSERT INTO tasks (title, description, assigned_to, start_date, due_date, bucket_id, priority, fee, outcome, percent_complete)
  VALUES 
    ('IT Infrastructure Upgrade', 'Complete overhaul of company IT systems including servers, networking, and security', 'Sarah Johnson', '2024-01-15', '2024-02-15', bucket1_id, 'High', '15%', 'Pending', 25),
    ('Office Cleaning Services', 'Annual contract for comprehensive office cleaning and maintenance services', 'Mike Davis', '2024-01-20', '2024-02-05', bucket2_id, 'Medium', 'R25,000', 'Panel', 60),
    ('Security System Installation', 'Installation of new CCTV and access control systems across all facilities', 'Emma Wilson', '2024-01-10', '2024-01-30', bucket4_id, 'Critical', '12%', 'Awarded', 100)
  RETURNING id INTO task1_id;

  -- Get the actual task IDs for checklist and comments
  SELECT id INTO task1_id FROM tasks WHERE title = 'IT Infrastructure Upgrade';
  SELECT id INTO task2_id FROM tasks WHERE title = 'Office Cleaning Services';
  SELECT id INTO task3_id FROM tasks WHERE title = 'Security System Installation';

  -- Insert sample checklist items
  INSERT INTO checklist_items (task_id, title, completed, position) VALUES
    (task1_id, 'Conduct initial requirements assessment', true, 1),
    (task1_id, 'Prepare technical specifications', false, 2),
    (task1_id, 'Get stakeholder approvals', false, 3),
    (task1_id, 'Finalize vendor selection criteria', false, 4),
    
    (task2_id, 'Review current cleaning standards', true, 1),
    (task2_id, 'Prepare service level agreements', true, 2),
    (task2_id, 'Conduct site visits with vendors', true, 3),
    (task2_id, 'Evaluate proposals', false, 4),
    (task2_id, 'Negotiate final terms', false, 5),
    
    (task3_id, 'Security assessment completed', true, 1),
    (task3_id, 'Equipment specifications finalized', true, 2),
    (task3_id, 'Installation schedule confirmed', true, 3),
    (task3_id, 'System testing completed', true, 4),
    (task3_id, 'Staff training conducted', true, 5);

  -- Insert sample comments
  INSERT INTO comments (task_id, content, username) VALUES
    (task1_id, 'Initial meeting with IT team scheduled for next week. Need to review current infrastructure first.', 'Sarah Johnson'),
    (task1_id, 'Stakeholders have requested additional security requirements. Will need to update specifications.', 'Mike Davis'),
    
    (task2_id, 'Three vendors have submitted proposals. All look competitive on pricing.', 'Mike Davis'),
    (task2_id, 'Site visit with CleanCorp went well. They understand our requirements.', 'Emma Wilson'),
    
    (task3_id, 'Installation completed successfully. All systems are operational.', 'Emma Wilson'),
    (task3_id, 'Final testing passed. Ready for handover to facilities team.', 'Sarah Johnson');

END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_bucket_id ON tasks(bucket_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_outcome ON tasks(outcome);
CREATE INDEX IF NOT EXISTS idx_checklist_items_task_id ON checklist_items(task_id);
CREATE INDEX IF NOT EXISTS idx_comments_task_id ON comments(task_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_task_id ON follow_ups(task_id);