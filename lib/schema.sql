-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'manager', 'user') DEFAULT 'user' NOT NULL,
  subscription_tier ENUM('free', 'basic', 'pro', 'enterprise') DEFAULT 'free' NOT NULL,
  subscription_status ENUM('active', 'cancelled', 'expired', 'trial') DEFAULT 'active' NOT NULL,
  subscription_start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  subscription_end_date TIMESTAMP NULL,
  verified BOOLEAN DEFAULT FALSE,
  verification_token VARCHAR(255),
  reset_token VARCHAR(255),
  reset_token_expires DATETIME NULL,
  google_id VARCHAR(255) UNIQUE DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- User usage tracking table
CREATE TABLE IF NOT EXISTS user_usage (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  month_year VARCHAR(7) NOT NULL, -- Format: YYYY-MM
  invoices_created INT DEFAULT 0,
  clients_added INT DEFAULT 0,
  emails_sent INT DEFAULT 0,
  ai_assistant_requests INT DEFAULT 0,
  api_calls_made INT DEFAULT 0,
  storage_used_mb INT DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_month (user_id, month_year)
);

-- Subscription limits table (for flexibility)
CREATE TABLE IF NOT EXISTS subscription_limits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tier ENUM('free', 'basic', 'pro', 'enterprise') NOT NULL UNIQUE,
  max_invoices_per_month INT DEFAULT -1, -- -1 for unlimited
  max_clients_total INT DEFAULT -1,
  max_emails_per_month INT DEFAULT -1,
  max_ai_requests_per_month INT DEFAULT -1,
  max_api_calls_per_month INT DEFAULT -1,
  max_storage_mb INT DEFAULT -1,
  email_automation BOOLEAN DEFAULT FALSE,
  ai_assistant BOOLEAN DEFAULT FALSE,
  analytics BOOLEAN DEFAULT FALSE,
  api_access BOOLEAN DEFAULT FALSE,
  priority_support BOOLEAN DEFAULT FALSE,
  custom_branding BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default subscription limits
INSERT INTO subscription_limits (tier, max_invoices_per_month, max_clients_total, max_emails_per_month, max_ai_requests_per_month, max_api_calls_per_month, max_storage_mb, email_automation, ai_assistant, analytics, api_access, priority_support, custom_branding) VALUES
('free', 5, 10, 50, 0, 0, 100, FALSE, FALSE, FALSE, FALSE, FALSE, FALSE),
('basic', 50, 100, 500, 0, 0, 1000, TRUE, FALSE, TRUE, FALSE, FALSE, FALSE),
('pro', 500, 1000, 5000, 200, 1000, 10000, TRUE, TRUE, TRUE, TRUE, TRUE, FALSE),
('enterprise', -1, -1, -1, -1, -1, -1, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE)
ON DUPLICATE KEY UPDATE 
  max_invoices_per_month = VALUES(max_invoices_per_month),
  max_clients_total = VALUES(max_clients_total),
  max_emails_per_month = VALUES(max_emails_per_month),
  max_ai_requests_per_month = VALUES(max_ai_requests_per_month),
  max_api_calls_per_month = VALUES(max_api_calls_per_month),
  max_storage_mb = VALUES(max_storage_mb),
  email_automation = VALUES(email_automation),
  ai_assistant = VALUES(ai_assistant),
  analytics = VALUES(analytics),
  api_access = VALUES(api_access),
  priority_support = VALUES(priority_support),
  custom_branding = VALUES(custom_branding);

-- Anti-abuse tracking table
CREATE TABLE IF NOT EXISTS abuse_tracking (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ip_address VARCHAR(45) NOT NULL,
  email_domain VARCHAR(255),
  device_fingerprint VARCHAR(255),
  user_id INT NULL,
  action_type ENUM('registration', 'login_attempt', 'verification_request', 'password_reset') NOT NULL,
  is_blocked BOOLEAN DEFAULT FALSE,
  block_reason VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_ip_address (ip_address),
  INDEX idx_email_domain (email_domain),
  INDEX idx_device_fingerprint (device_fingerprint),
  INDEX idx_created_at (created_at)
);

-- Payment transactions table
CREATE TABLE IF NOT EXISTS payment_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  transaction_id VARCHAR(255) NOT NULL UNIQUE,
  payment_provider ENUM('stripe', 'paypal', 'manual') NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  subscription_tier ENUM('basic', 'pro', 'enterprise') NOT NULL,
  billing_period ENUM('monthly', 'yearly') NOT NULL,
  status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  provider_data JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  address TEXT,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  client_id INT NOT NULL,
  status ENUM('scheduled', 'confirmed', 'cancelled', 'completed') DEFAULT 'scheduled',
  location VARCHAR(255),
  notes TEXT,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  client_id INT NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0,
  tax_rate DECIMAL(5, 2) DEFAULT 0,
  tax_amount DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL DEFAULT 0,
  status ENUM('draft', 'sent', 'viewed', 'paid', 'overdue') DEFAULT 'draft',
  notes TEXT,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Invoice items table
CREATE TABLE IF NOT EXISTS invoice_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  description TEXT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  rate DECIMAL(10, 2) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

-- Email templates table
CREATE TABLE IF NOT EXISTS email_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  type VARCHAR(50) NOT NULL,
  status ENUM('draft', 'active') DEFAULT 'draft',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Automation workflows table
CREATE TABLE IF NOT EXISTS automation_workflows (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  trigger_type ENUM('invoice_created', 'invoice_due', 'invoice_overdue', 'client_added') NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Workflow steps table
CREATE TABLE IF NOT EXISTS workflow_steps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  workflow_id INT NOT NULL,
  step_order INT NOT NULL,
  action_type ENUM('send_email', 'wait', 'update_status', 'notify') NOT NULL,
  action_data JSON NOT NULL,
  status ENUM('pending', 'completed', 'failed', 'in_progress') DEFAULT 'pending',
  execution_time TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (workflow_id) REFERENCES automation_workflows(id) ON DELETE CASCADE
);

-- Scheduled emails table
CREATE TABLE IF NOT EXISTS scheduled_emails (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email_template_id INT NOT NULL,
  recipient VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  recipient_type ENUM('client', 'client_group', 'all', 'direct') DEFAULT 'direct',
  recipient_data JSON,
  scheduled_date DATETIME NOT NULL,
  sent_date DATETIME NULL,
  status ENUM('scheduled', 'sent', 'failed') DEFAULT 'scheduled',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (email_template_id) REFERENCES email_templates(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Email logs table
CREATE TABLE IF NOT EXISTS email_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email_template_id INT,
  recipient VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  status ENUM('sent', 'failed', 'opened', 'clicked') NOT NULL,
  error_message TEXT,
  user_id INT,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (email_template_id) REFERENCES email_templates(id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Workflow logs table
CREATE TABLE IF NOT EXISTS workflow_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  workflow_id INT NOT NULL,
  step_id INT,
  action VARCHAR(50) NOT NULL,
  status ENUM('success', 'failure', 'info') NOT NULL,
  message TEXT,
  data JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workflow_id) REFERENCES automation_workflows(id) ON DELETE CASCADE,
  FOREIGN KEY (step_id) REFERENCES workflow_steps(id) ON DELETE SET NULL
);

-- Workflow triggers table
CREATE TABLE IF NOT EXISTS workflow_triggers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  workflow_id INT NOT NULL,
  trigger_type VARCHAR(50) NOT NULL,
  entity_id INT NULL,
  status ENUM('triggered', 'completed', 'failed') DEFAULT 'triggered',
  trigger_data JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (workflow_id) REFERENCES automation_workflows(id) ON DELETE CASCADE
);

-- Enquiries table
CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('website', 'chatbot') NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert demo users with different subscription tiers
INSERT INTO users (name, email, password_hash, role, subscription_tier, subscription_status) VALUES 
('Demo User', 'demo@autoflow.com', '$2b$10$demohashedpasswordfordemopurposesonly', 'user', 'free', 'active'),
('Pro User', 'pro@autoflow.com', '$2b$10$demohashedpasswordfordemopurposesonly', 'user', 'pro', 'active'),
('Admin User', 'admin@autoflow.com', '$2b$10$demohashedpasswordfordemopurposesonly', 'admin', 'enterprise', 'active')
ON DUPLICATE KEY UPDATE 
  subscription_tier = VALUES(subscription_tier),
  subscription_status = VALUES(subscription_status);

-- Initialize usage tracking for demo users
INSERT INTO user_usage (user_id, month_year, invoices_created, clients_added, emails_sent, ai_assistant_requests) 
SELECT u.id, DATE_FORMAT(NOW(), '%Y-%m'), 
  CASE 
    WHEN u.subscription_tier = 'free' THEN 2
    WHEN u.subscription_tier = 'pro' THEN 15
    WHEN u.subscription_tier = 'enterprise' THEN 45
    ELSE 8
  END,
  CASE 
    WHEN u.subscription_tier = 'free' THEN 3
    WHEN u.subscription_tier = 'pro' THEN 25
    WHEN u.subscription_tier = 'enterprise' THEN 150
    ELSE 12
  END,
  CASE 
    WHEN u.subscription_tier = 'free' THEN 5
    WHEN u.subscription_tier = 'pro' THEN 120
    WHEN u.subscription_tier = 'enterprise' THEN 500
    ELSE 45
  END,
  CASE 
    WHEN u.subscription_tier = 'pro' THEN 8
    WHEN u.subscription_tier = 'enterprise' THEN 35
    ELSE 0
  END
FROM users u 
WHERE u.email IN ('demo@autoflow.com', 'pro@autoflow.com', 'admin@autoflow.com')
ON DUPLICATE KEY UPDATE 
  invoices_created = VALUES(invoices_created),
  clients_added = VALUES(clients_added),
  emails_sent = VALUES(emails_sent),
  ai_assistant_requests = VALUES(ai_assistant_requests);
