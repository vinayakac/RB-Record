/*
# Create owner-scoped user settings

1. New Tables
- `user_settings` stores each signed-in user's notification and privacy choices.
- `user_id` is the authenticated user's primary key and defaults to `auth.uid()`.
- `notifications_enabled` controls in-app notification preferences.
- `private_account` controls whether the user's profile is treated as private.
- `allow_comments` controls whether comments are allowed on the user's reels.
- `updated_at` records the last preference change.

2. Security
- Row level security is enabled on `user_settings`.
- Only the authenticated owner can select, insert, update, or delete their settings.
- The anon role has no access.

3. Important Notes
- Existing profiles, reels, wallets, and subscriptions are unchanged.
- Upserts from the preferences screen use the authenticated user's default owner value.
*/

CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id uuid PRIMARY KEY NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  notifications_enabled boolean NOT NULL DEFAULT true,
  private_account boolean NOT NULL DEFAULT false,
  allow_comments boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_settings TO authenticated;

DROP POLICY IF EXISTS "select_own_user_settings" ON public.user_settings;
CREATE POLICY "select_own_user_settings" ON public.user_settings
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_user_settings" ON public.user_settings;
CREATE POLICY "insert_own_user_settings" ON public.user_settings
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_user_settings" ON public.user_settings;
CREATE POLICY "update_own_user_settings" ON public.user_settings
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_user_settings" ON public.user_settings;
CREATE POLICY "delete_own_user_settings" ON public.user_settings
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
