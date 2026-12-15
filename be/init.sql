CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Households
CREATE TABLE IF NOT EXISTS households (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand VARCHAR(50) NOT NULL DEFAULT 'J PREP',
  school VARCHAR(100) NOT NULL,
  lifecycle_stage VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Parents
CREATE TABLE IF NOT EXISTS parents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID REFERENCES households(id),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  phone VARCHAR(20),
  line_id VARCHAR(100),
  role VARCHAR(20) DEFAULT 'primary',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Students
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID REFERENCES households(id),
  name VARCHAR(100) NOT NULL,
  grade VARCHAR(20),
  brand VARCHAR(50) DEFAULT 'J PREP',
  school VARCHAR(100),
  status VARCHAR(50) DEFAULT 'enrolled',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Deals
CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID REFERENCES households(id),
  student_id UUID REFERENCES students(id),
  status VARCHAR(50) DEFAULT 'lead',
  channel VARCHAR(50) DEFAULT 'web',
  assigned_school VARCHAR(100),
  assigned_staff VARCHAR(100),
  notes TEXT,
  last_contact_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Contacts
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID REFERENCES households(id),
  deal_id UUID REFERENCES deals(id),
  type VARCHAR(50),
  content TEXT,
  staff_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Trials
CREATE TABLE IF NOT EXISTS trials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id),
  deal_id UUID REFERENCES deals(id),
  trial_date TIMESTAMP,
  school VARCHAR(100),
  instructor VARCHAR(100),
  status VARCHAR(50) DEFAULT 'scheduled',
  follow_up_day0 BOOLEAN DEFAULT FALSE,
  follow_up_day2 BOOLEAN DEFAULT FALSE,
  follow_up_day5 BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enrollments
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id),
  deal_id UUID REFERENCES deals(id),
  enrolled_at TIMESTAMP DEFAULT NOW(),
  plan VARCHAR(100),
  school VARCHAR(100),
  status VARCHAR(50) DEFAULT 'active'
);

-- Retention (Churn)
CREATE TABLE IF NOT EXISTS retentions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id),
  churn_score FLOAT DEFAULT 0,
  churn_level VARCHAR(10) DEFAULT 'LOW',
  shap_reason TEXT,
  action_history JSONB DEFAULT '[]',
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID REFERENCES households(id),
  deal_id UUID REFERENCES deals(id),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  due_date TIMESTAMP,
  status VARCHAR(50) DEFAULT 'pending',
  priority VARCHAR(20) DEFAULT 'normal',
  assigned_to VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'staff',
  school VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Knowledge Base
CREATE TABLE IF NOT EXISTS knowledge_docs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100),
  embedding vector(1536),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  action VARCHAR(100),
  resource VARCHAR(100),
  resource_id VARCHAR(200),
  ip_address VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Seed Users
INSERT INTO users (email, password_hash, name, role, school) VALUES
('admin@jprep.jp', '$2a$10$rOzGzSjZ4VKJ.9h6K7uH4OqI2FJqAcK8WTBIQmz6HGWqNJDkzI7Wi', '管理者', 'admin', '渋谷校'),
('manager@jprep.jp', '$2a$10$rOzGzSjZ4VKJ.9h6K7uH4OqI2FJqAcK8WTBIQmz6HGWqNJDkzI7Wi', '校舎長 田中', 'branch_manager', '渋谷校'),
('staff@jprep.jp', '$2a$10$rOzGzSjZ4VKJ.9h6K7uH4OqI2FJqAcK8WTBIQmz6HGWqNJDkzI7Wi', 'スタッフ 佐藤', 'staff', '渋谷校'),
('executive@jprep.jp', '$2a$10$rOzGzSjZ4VKJ.9h6K7uH4OqI2FJqAcK8WTBIQmz6HGWqNJDkzI7Wi', '経営層 鈴木', 'executive', NULL)
ON CONFLICT (email) DO NOTHING;

-- Seed Households
INSERT INTO households (id, brand, school, lifecycle_stage) VALUES
('11111111-1111-1111-1111-111111111111', 'J PREP', '渋谷校', 'active'),
('22222222-2222-2222-2222-222222222222', 'Sunnyside', '新宿校', 'trial'),
('33333333-3333-3333-3333-333333333333', 'Kids A+', '渋谷校', 'lead'),
('44444444-4444-4444-4444-444444444444', 'J PREP', '渋谷校', 'at_risk')
ON CONFLICT (id) DO NOTHING;

-- Seed Parents
INSERT INTO parents (household_id, name, email, phone, line_id, role) VALUES
('11111111-1111-1111-1111-111111111111', '山田 花子', 'hanako@example.com', '090-1234-5678', 'line_yamada', 'primary'),
('11111111-1111-1111-1111-111111111111', '山田 太郎', 'taro@example.com', '090-8765-4321', NULL, 'secondary'),
('22222222-2222-2222-2222-222222222222', '田中 美咲', 'misaki@example.com', '080-2345-6789', 'line_tanaka', 'primary'),
('33333333-3333-3333-3333-333333333333', '鈴木 一郎', 'ichiro@example.com', '070-3456-7890', NULL, 'primary'),
('44444444-4444-4444-4444-444444444444', '佐藤 裕子', 'yuko@example.com', '090-4567-8901', 'line_sato', 'primary');

-- Seed Students
INSERT INTO students (id, household_id, name, grade, brand, school, status) VALUES
('aaaa0001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', '山田 健太', '中学2年', 'J PREP', '渋谷校', 'enrolled'),
('aaaa0002-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', '田中 さくら', '小学4年', 'Sunnyside', '新宿校', 'trial'),
('aaaa0003-0000-0000-0000-000000000003', '33333333-3333-3333-3333-333333333333', '鈴木 翔太', '小学1年', 'Kids A+', '渋谷校', 'lead'),
('aaaa0004-0000-0000-0000-000000000004', '44444444-4444-4444-4444-444444444444', '佐藤 彩香', '高校1年', 'J PREP', '渋谷校', 'enrolled')
ON CONFLICT (id) DO NOTHING;

-- Seed Deals
INSERT INTO deals (household_id, student_id, status, channel, assigned_school, assigned_staff, notes, last_contact_at) VALUES
('11111111-1111-1111-1111-111111111111', 'aaaa0001-0000-0000-0000-000000000001', 'enrollment', 'web', '渋谷校', '佐藤', '順調に進捗。次回面談予定。', NOW() - INTERVAL '2 hours'),
('22222222-2222-2222-2222-222222222222', 'aaaa0002-0000-0000-0000-000000000002', 'trial', 'line', '新宿校', '田中', '体験申込済み。', NOW() - INTERVAL '1 day'),
('33333333-3333-3333-3333-333333333333', 'aaaa0003-0000-0000-0000-000000000003', 'lead', 'web_form', '渋谷校', NULL, 'Webフォームから問い合わせ', NOW() - INTERVAL '25 hours'),
('44444444-4444-4444-4444-444444444444', 'aaaa0004-0000-0000-0000-000000000004', 'enrollment', 'phone', '渋谷校', '山田', '退塾リスクあり。要フォロー。', NOW() - INTERVAL '5 days');

-- Seed Contacts
INSERT INTO contacts (household_id, type, content, staff_name) VALUES
('11111111-1111-1111-1111-111111111111', 'line', '体験後のお礼メッセージを送信', '佐藤'),
('11111111-1111-1111-1111-111111111111', 'phone', '入塾意向を確認。前向きな回答。', '佐藤'),
('22222222-2222-2222-2222-222222222222', 'web_form', 'Webフォームから体験申込が入りました', 'システム'),
('44444444-4444-4444-4444-444444444444', 'phone', '保護者から退塾の相談あり', '山田');

-- Seed Retentions
INSERT INTO retentions (student_id, churn_score, churn_level, shap_reason) VALUES
('aaaa0001-0000-0000-0000-000000000001', 0.15, 'LOW', '出席率が高く、成績も安定しています。退塾リスクは低いです。'),
('aaaa0002-0000-0000-0000-000000000002', 0.42, 'MED', '体験後のフォローが不足しています。保護者との連絡頻度を上げることを推奨します。'),
('aaaa0004-0000-0000-0000-000000000004', 0.78, 'HIGH', '直近2ヶ月の出席率が60%以下、保護者との連絡が5日以上途絶えています。早急なフォローが必要です。');

-- Seed Tasks
INSERT INTO tasks (household_id, title, description, due_date, status, priority, assigned_to) VALUES
('22222222-2222-2222-2222-222222222222', 'Day2フォローコール', '体験後2日目のフォローアップコール実施', NOW() + INTERVAL '1 day', 'pending', 'high', '田中'),
('33333333-3333-3333-3333-333333333333', '未対応リード対応', '24時間以上未対応のリードへの連絡', NOW(), 'pending', 'urgent', NULL),
('44444444-4444-4444-4444-444444444444', '退塾防止面談', 'チャーンリスクHIGH。緊急面談設定が必要', NOW() + INTERVAL '2 days', 'pending', 'urgent', '山田'),
('11111111-1111-1111-1111-111111111111', '入塾書類確認', '入塾書類の最終確認と署名取得', NOW() + INTERVAL '3 days', 'pending', 'normal', '佐藤');

-- Seed Knowledge Docs
INSERT INTO knowledge_docs (title, content, category) VALUES
('入塾手続きについて', '入塾の手続きは以下の通りです。1. 体験授業の申込み 2. 体験授業の受講 3. 入塾意向の確認 4. 入塾書類の記入 5. 月謝の支払い方法の確認 6. 授業開始。入塾金は30,000円（税込）です。', 'admission'),
('退塾手続きについて', '退塾をご希望の場合は、月末日の2週間前までに校舎スタッフへお申し出ください。退塾月の月謝は日割り計算となります。退塾届の記入が必要です。', 'withdrawal'),
('月謝・費用について', '月謝は週1回コースで月額15,000円〜、週2回コースで月額25,000円〜となっています。教材費は別途必要です。クレジットカード・口座振替に対応しています。', 'fees'),
('振替授業について', '欠席の場合は振替授業が可能です。欠席連絡は授業開始の1時間前までにお願いします。振替期間は翌月末までです。振替は同学年・同レベルのクラスで実施します。', 'attendance'),
('定期面談について', '年2回（6月・12月）に保護者面談を実施しています。学習進捗・目標確認・次学期の方針を話し合います。面談時間は約30分です。希望に応じて追加面談も可能です。', 'interview'),
('ブランドについて', 'J PREPは中高生向け英語・進学対策、Sunnysideは小学生向け英語、Kids A+は幼児〜小学生向け総合学習のブランドです。兄弟割引制度もあります。', 'brand'),
('LINEアカウント連携', 'J PREP公式LINEアカウントを友だち追加後、連携コード（校舎スタッフからお伝えします）を入力してください。連携後はLINEで予約確認・お知らせ受信が可能です。', 'line'),
('パスワードリセット', 'パスワードを忘れた場合は校舎スタッフまたはシステム管理者にお申し出ください。管理者がパスワードリセットリンクをメールアドレスに送信します。', 'account');