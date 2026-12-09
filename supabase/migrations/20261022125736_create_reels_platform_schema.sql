/*
# Reels Platform - Complete Database Schema

## Overview
Creates the full database schema for a short-video (reels) recording platform.

## Tables
- profiles: user profile/channel data
- categories: content categories (Sports, Entertainment, Education, Weather, Special)
- videos: recorded video posts with location data
- likes: user likes on videos
- comments: user comments on videos
- follows: user follow relationships
- subscription_plans: subscription tiers (Free, 5min, 15min, 30min)
- user_subscriptions: active subscriptions
- wallet_transactions: credit/debit history
- user_wallets: current balance
- coupon_codes: discount coupons

## Security
- RLS on all tables
- Owner-scoped policies using auth.uid()
- Public read on videos, profiles, categories for watchers
*/

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  username text UNIQUE,
  bio text DEFAULT '',
  avatar_url text DEFAULT '',
  channel_name text DEFAULT '',
  followers_count integer DEFAULT 0,
  following_count integer DEFAULT 0,
  total_views bigint DEFAULT 0,
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;
GRANT SELECT ON profiles TO anon;

DROP POLICY IF EXISTS "select_profiles" ON profiles;
CREATE POLICY "select_profiles" ON profiles FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ CATEGORIES ============
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  icon_name text DEFAULT '',
  color text DEFAULT '',
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON categories TO anon, authenticated;

DROP POLICY IF EXISTS "select_categories" ON categories;
CREATE POLICY "select_categories" ON categories FOR SELECT TO anon, authenticated USING (true);

-- ============ VIDEOS ============
CREATE TABLE IF NOT EXISTS videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  description text DEFAULT '',
  category_id uuid REFERENCES categories(id),
  video_url text NOT NULL DEFAULT '',
  thumbnail_url text DEFAULT '',
  duration_seconds integer NOT NULL DEFAULT 60,
  view_count bigint DEFAULT 0,
  like_count integer DEFAULT 0,
  comment_count integer DEFAULT 0,
  location_lat double precision,
  location_lng double precision,
  location_name text DEFAULT '',
  hashtags text[] DEFAULT '{}',
  is_public boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON videos TO authenticated;
GRANT SELECT ON videos TO anon;

DROP POLICY IF EXISTS "select_videos" ON videos;
CREATE POLICY "select_videos" ON videos FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_videos" ON videos;
CREATE POLICY "insert_own_videos" ON videos FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_videos" ON videos;
CREATE POLICY "update_own_videos" ON videos FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_videos" ON videos;
CREATE POLICY "delete_own_videos" ON videos FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ LIKES ============
CREATE TABLE IF NOT EXISTS likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id uuid NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, video_id)
);
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON likes TO authenticated;
GRANT SELECT ON likes TO anon;

DROP POLICY IF EXISTS "select_likes" ON likes;
CREATE POLICY "select_likes" ON likes FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_like" ON likes;
CREATE POLICY "insert_own_like" ON likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_like" ON likes;
CREATE POLICY "delete_own_like" ON likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ COMMENTS ============
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id uuid NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON comments TO authenticated;
GRANT SELECT ON comments TO anon;

DROP POLICY IF EXISTS "select_comments" ON comments;
CREATE POLICY "select_comments" ON comments FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_comment" ON comments;
CREATE POLICY "insert_own_comment" ON comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_comment" ON comments;
CREATE POLICY "delete_own_comment" ON comments FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ FOLLOWS ============
CREATE TABLE IF NOT EXISTS follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  followee_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(follower_id, followee_id)
);
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON follows TO authenticated;

DROP POLICY IF EXISTS "select_follows" ON follows;
CREATE POLICY "select_follows" ON follows FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_follow" ON follows;
CREATE POLICY "insert_own_follow" ON follows FOR INSERT TO authenticated WITH CHECK (auth.uid() = follower_id);

DROP POLICY IF EXISTS "delete_own_follow" ON follows;
CREATE POLICY "delete_own_follow" ON follows FOR DELETE TO authenticated USING (auth.uid() = follower_id);

-- ============ SUBSCRIPTION PLANS ============
CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  max_duration_seconds integer NOT NULL,
  monthly_price numeric(10,2) NOT NULL DEFAULT 0,
  overage_per_minute numeric(10,2) NOT NULL DEFAULT 0,
  description text DEFAULT '',
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON subscription_plans TO anon, authenticated;

DROP POLICY IF EXISTS "select_subscription_plans" ON subscription_plans;
CREATE POLICY "select_subscription_plans" ON subscription_plans FOR SELECT TO anon, authenticated USING (true);

-- ============ USER SUBSCRIPTIONS ============
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES subscription_plans(id),
  started_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON user_subscriptions TO authenticated;

DROP POLICY IF EXISTS "select_own_subscriptions" ON user_subscriptions;
CREATE POLICY "select_own_subscriptions" ON user_subscriptions FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_subscription" ON user_subscriptions;
CREATE POLICY "insert_own_subscription" ON user_subscriptions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_subscription" ON user_subscriptions;
CREATE POLICY "update_own_subscription" ON user_subscriptions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ WALLET TRANSACTIONS ============
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL,
  type text NOT NULL CHECK (type IN ('credit', 'debit')),
  description text DEFAULT '',
  reference_id text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON wallet_transactions TO authenticated;

DROP POLICY IF EXISTS "select_own_transactions" ON wallet_transactions;
CREATE POLICY "select_own_transactions" ON wallet_transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_transaction" ON wallet_transactions;
CREATE POLICY "insert_own_transaction" ON wallet_transactions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- ============ USER WALLETS ============
CREATE TABLE IF NOT EXISTS user_wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  balance numeric(10,2) NOT NULL DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE user_wallets ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON user_wallets TO authenticated;

DROP POLICY IF EXISTS "select_own_wallet" ON user_wallets;
CREATE POLICY "select_own_wallet" ON user_wallets FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_wallet" ON user_wallets;
CREATE POLICY "insert_own_wallet" ON user_wallets FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_wallet" ON user_wallets;
CREATE POLICY "update_own_wallet" ON user_wallets FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ COUPON CODES ============
CREATE TABLE IF NOT EXISTS coupon_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric(10,2) NOT NULL,
  max_uses integer DEFAULT 100,
  used_count integer DEFAULT 0,
  expires_at timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE coupon_codes ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON coupon_codes TO authenticated;

DROP POLICY IF EXISTS "select_coupons" ON coupon_codes;
CREATE POLICY "select_coupons" ON coupon_codes FOR SELECT TO authenticated USING (is_active = true);

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_videos_created_at ON videos (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_videos_user_id ON videos (user_id);
CREATE INDEX IF NOT EXISTS idx_videos_category_id ON videos (category_id);
CREATE INDEX IF NOT EXISTS idx_likes_video_id ON likes (video_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes (user_id);
CREATE INDEX IF NOT EXISTS idx_comments_video_id ON comments (video_id);
CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON follows (follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_followee_id ON follows (followee_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id ON wallet_transactions (user_id, created_at DESC);

-- ============ SEED DATA: CATEGORIES ============
INSERT INTO categories (name, slug, icon_name, color, sort_order) VALUES
  ('Sports', 'sports', 'Trophy', '#FF6B35', 1),
  ('Entertainment', 'entertainment', 'Clapperboard', '#E84855', 2),
  ('Education', 'education', 'GraduationCap', '#2563EB', 3),
  ('Weather', 'weather', 'CloudSun', '#0891B2', 4),
  ('Special', 'special', 'Sparkles', '#7C3AED', 5)
ON CONFLICT (slug) DO NOTHING;

-- ============ SEED DATA: SUBSCRIPTION PLANS ============
INSERT INTO subscription_plans (name, max_duration_seconds, monthly_price, overage_per_minute, description, sort_order) VALUES
  ('Free', 60, 0.00, 0.00, 'Record reels up to 60 seconds. Free forever.', 0),
  ('Creator 5 min', 300, 988.00, 1.00, 'Record videos up to 5 minutes. Overage: 1 per minute after limit.', 1),
  ('Creator 15 min', 900, 1488.00, 0.75, 'Record videos up to 15 minutes. Overage: 0.75 per minute after limit.', 2),
  ('Creator 30 min', 1800, 1888.00, 0.50, 'Record videos up to 30 minutes. Overage: 0.50 per minute after limit.', 3)
ON CONFLICT DO NOTHING;

-- ============ SEED DATA: COUPON CODES ============
INSERT INTO coupon_codes (code, discount_type, discount_value, max_uses, is_active) VALUES
  ('WELCOME50', 'percentage', 50, 1000, true),
  ('FIRST100', 'fixed', 100, 500, true),
  ('CREATOR20', 'percentage', 20, 2000, true)
ON CONFLICT (code) DO NOTHING;

-- ============ GRANT service_role ============
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles, videos, likes, comments, follows, subscription_plans, user_subscriptions, wallet_transactions, user_wallets, coupon_codes, categories TO service_role;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO service_role;
