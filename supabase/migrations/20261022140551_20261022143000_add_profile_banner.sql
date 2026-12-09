/*
# Add channel banner support

1. Purpose
- Adds an optional banner image URL to creator profiles so each channel can present a customizable header image.

2. Modified Tables
- `profiles.banner_url` (text, nullable): URL of the creator's channel banner image.

3. Security
- No new table is exposed.
- Existing profile row-level security and profile update grants continue to govern access.

4. Data Safety
- The new column is nullable and does not change or remove any existing profile data.
*/

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS banner_url text DEFAULT '';
