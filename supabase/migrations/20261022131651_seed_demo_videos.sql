/*
# Seed Demo Creators and Videos
Creates 6 demo creator accounts with profiles and 14 realistic demo videos
with Pexels thumbnail images across all categories.
*/

-- ============ DEMO CREATOR USERS ============
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'arjun_sports@reelbox.app', crypt('reelbox_arjun_sports', gen_salt('bf')), now(), now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('a2222222-2222-2222-2222-222222222222', 'priya_dance@reelbox.app', crypt('reelbox_priya_dance', gen_salt('bf')), now(), now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('a3333333-3333-3333-3333-333333333333', 'rahul_food@reelbox.app', crypt('reelbox_rahul_food', gen_salt('bf')), now(), now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('a4444444-4444-4444-4444-444444444444', 'sneha_yoga@reelbox.app', crypt('reelbox_sneha_yoga', gen_salt('bf')), now(), now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('a5555555-5555-5555-5555-555555555555', 'vicky_travel@reelbox.app', crypt('reelbox_vicky_travel', gen_salt('bf')), now(), now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('a6666666-6666-6666-6666-666666666666', 'karan_city@reelbox.app', crypt('reelbox_karan_city', gen_salt('bf')), now(), now(), now(), '{}'::jsonb, '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- ============ DEMO PROFILES ============
INSERT INTO profiles (user_id, display_name, username, bio, channel_name, followers_count, following_count, total_views, is_verified, avatar_url)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'Arjun Sports', 'arjun_sports', 'Cricket lover | Stadium vibes | Live reactions', 'Arjun Sports Zone', 45200, 120, 1200000, true, ''),
  ('a2222222-2222-2222-2222-222222222222', 'Priya Dance', 'priya_dance', 'Dancer | Performer | Entertainment creator', 'Priya Dance Channel', 89300, 200, 3500000, true, ''),
  ('a3333333-3333-3333-3333-333333333333', 'Rahul Foodie', 'rahul_foodie', 'Street food explorer | India food journey', 'Rahul Food Diaries', 67100, 150, 2100000, false, ''),
  ('a4444444-4444-4444-4444-444444444444', 'Sneha Yoga', 'sneha_yoga', 'Yoga instructor | Wellness guide | Education', 'Sneha Wellness', 32000, 80, 890000, false, ''),
  ('a5555555-5555-5555-5555-555555555555', 'Vicky Travel', 'vicky_travel', 'Travel vlogger | Monsoon chaser | Weather geek', 'Vicky Travels', 154000, 300, 5600000, true, ''),
  ('a6666666-6666-6666-6666-666666666666', 'Karan City Life', 'karan_city', 'City lights | Night scenes | Special moments', 'Karan City Stories', 23000, 60, 540000, false, '')
ON CONFLICT (user_id) DO NOTHING;

-- ============ DEMO VIDEOS ============
INSERT INTO videos (user_id, title, description, category_id, video_url, thumbnail_url, duration_seconds, view_count, like_count, comment_count, location_lat, location_lng, location_name, hashtags, is_public, created_at)
SELECT
  v.col1, v.col2, v.col3, c.id, v.col5, v.col6, v.col7, v.col8, v.col9, v.col10, v.col11, v.col12, v.col13, v.col14, true, v.col15
FROM (VALUES
  ('a1111111-1111-1111-1111-111111111111'::uuid, 'Incredible six at Narendra Modi Stadium!'::text, 'What a match! The crowd went absolutely wild when this six was hit.'::text, 'sports'::text, 'https://images.pexels.com/photos/36230651/pexels-photo-36230651.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/36230651/pexels-photo-36230651.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 45, 285000, 12500, 340, 23.0225, 72.5714, 'Ahmedabad, Gujarat'::text, ARRAY['cricket','six','stadium','ipl']::text[], now() - interval '2 hours'),
  ('a1111111-1111-1111-1111-111111111111'::uuid, 'Perfect batting form on a sunny day'::text, 'Slow mo breakdown of the perfect cricket batting technique.'::text, 'sports'::text, 'https://images.pexels.com/photos/28758998/pexels-photo-28758998.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/28758998/pexels-photo-28758998.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 58, 142000, 6200, 180, 12.9716, 77.5946, 'Bengaluru, Karnataka'::text, ARRAY['cricket','batting','technique']::text[], now() - interval '5 hours'),
  ('a1111111-1111-1111-1111-111111111111'::uuid, 'Stadium view from the top - breathtaking!'::text, 'The view from the top tier of this cricket stadium is something else.'::text, 'sports'::text, 'https://images.pexels.com/photos/24394759/pexels-photo-24394759.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/24394759/pexels-photo-24394759.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 38, 98000, 4100, 95, 22.5726, 88.3639, 'Kolkata, West Bengal'::text, ARRAY['cricket','stadium','view']::text[], now() - interval '1 day'),
  ('a2222222-2222-2222-2222-222222222222'::uuid, 'Folk dance performance that will amaze you'::text, 'Three young performers delivering an unforgettable folk dance routine.'::text, 'entertainment'::text, 'https://images.pexels.com/photos/12327992/pexels-photo-12327992.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/12327992/pexels-photo-12327992.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 52, 520000, 24000, 890, 28.6139, 77.2090, 'New Delhi, Delhi'::text, ARRAY['dance','folk','performance']::text[], now() - interval '3 hours'),
  ('a2222222-2222-2222-2222-222222222222'::uuid, 'Graceful fabric dance under the spotlight'::text, 'When art meets movement. This performance left the audience speechless.'::text, 'entertainment'::text, 'https://images.pexels.com/photos/13632046/pexels-photo-13632046.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/13632046/pexels-photo-13632046.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 47, 310000, 15000, 520, 19.0760, 72.8777, 'Mumbai, Maharashtra'::text, ARRAY['dance','art','stage']::text[], now() - interval '8 hours'),
  ('a2222222-2222-2222-2222-222222222222'::uuid, 'Ballerina under the spotlight - pure magic'::text, 'A ballerina performing under a single spotlight. The most beautiful thing today.'::text, 'entertainment'::text, 'https://images.pexels.com/photos/4250534/pexels-photo-4250534.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/4250534/pexels-photo-4250534.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 35, 180000, 8200, 230, 13.0827, 80.2707, 'Chennai, Tamil Nadu'::text, ARRAY['ballet','dance','spotlight']::text[], now() - interval '2 days'),
  ('a3333333-3333-3333-3333-333333333333'::uuid, 'Jaipur street food - you have to try this!'::text, 'Exploring the amazing street food of Jaipur. From kachori to lassi!'::text, 'education'::text, 'https://images.pexels.com/photos/984534/pexels-photo-984534.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/984534/pexels-photo-984534.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 55, 420000, 18000, 650, 26.9124, 75.7873, 'Jaipur, Rajasthan'::text, ARRAY['streetfood','jaipur','food']::text[], now() - interval '4 hours'),
  ('a4444444-4444-4444-4444-444444444444'::uuid, 'Morning yoga routine for beginners'::text, 'Start your day with this simple yoga routine. Perfect for beginners.'::text, 'education'::text, 'https://images.pexels.com/photos/2985098/pexels-photo-2985098.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/2985098/pexels-photo-2985098.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 60, 165000, 7200, 190, 15.2993, 74.1240, 'Goa, India'::text, ARRAY['yoga','beginners','wellness']::text[], now() - interval '6 hours'),
  ('a3333333-3333-3333-3333-333333333333'::uuid, 'Fresh corn on the streets of the city'::text, 'The simplest things are the best. Watch this street vendor roast fresh corn.'::text, 'education'::text, 'https://images.pexels.com/photos/12911496/pexels-photo-12911496.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/12911496/pexels-photo-12911496.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 42, 89000, 3800, 110, 19.0760, 72.8777, 'Mumbai, Maharashtra'::text, ARRAY['streetfood','corn','vendor']::text[], now() - interval '12 hours'),
  ('a5555555-5555-5555-5555-555555555555'::uuid, 'Monsoon clouds over the Western Ghats'::text, 'Aerial view of monsoon clouds rolling over the lush green valleys.'::text, 'weather'::text, 'https://images.pexels.com/photos/37026801/pexels-photo-37026801.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/37026801/pexels-photo-37026801.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 50, 680000, 31000, 1200, 18.1124, 74.5210, 'Sahyadri Hills, Maharashtra'::text, ARRAY['monsoon','clouds','nature','aerial']::text[], now() - interval '1 hour'),
  ('a5555555-5555-5555-5555-555555555555'::uuid, 'Waterfall in Himachal during monsoon'::text, 'This hidden waterfall in Himachal Pradesh comes alive during the monsoon.'::text, 'weather'::text, 'https://images.pexels.com/photos/32031275/pexels-photo-32031275.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/32031275/pexels-photo-32031275.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 58, 390000, 17000, 580, 31.1048, 77.1734, 'Himachal Pradesh, India'::text, ARRAY['waterfall','monsoon','himachal']::text[], now() - interval '10 hours'),
  ('a6666666-6666-6666-6666-666666666666'::uuid, 'City traffic at night - light trails'::text, 'Long exposure of highway traffic at night. The light trails look like a painting!'::text, 'special'::text, 'https://images.pexels.com/photos/11718450/pexels-photo-11718450.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/11718450/pexels-photo-11718450.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 45, 156000, 6800, 210, 22.5675, 88.3700, 'Kolkata, West Bengal'::text, ARRAY['night','traffic','lights']::text[], now() - interval '7 hours'),
  ('a6666666-6666-6666-6666-666666666666'::uuid, 'Orange-lit streets at night - cinematic'::text, 'The city glows orange at night. This is why I love recording after dark.'::text, 'special'::text, 'https://images.pexels.com/photos/29084942/pexels-photo-29084942.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/29084942/pexels-photo-29084942.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 38, 78000, 3400, 85, 19.0760, 72.8777, 'Mumbai, Maharashtra'::text, ARRAY['night','cinematic','citylights']::text[], now() - interval '18 hours'),
  ('a3333333-3333-3333-3333-333333333333'::uuid, 'Colorful spice market - feast for eyes'::text, 'Walking through this vibrant spice market. The colors and aromas are incredible!'::text, 'special'::text, 'https://images.pexels.com/photos/13612713/pexels-photo-13612713.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 'https://images.pexels.com/photos/13612713/pexels-photo-13612713.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'::text, 52, 234000, 9800, 340, 26.9124, 75.7873, 'Jaipur, Rajasthan'::text, ARRAY['spices','market','colors']::text[], now() - interval '20 hours')
) AS v(col1, col2, col3, col4, col5, col6, col7, col8, col9, col10, col11, col12, col13, col14, col15)
JOIN categories c ON c.slug = v.col4
ON CONFLICT DO NOTHING;

-- ============ DEMO COMMENTS ============
INSERT INTO comments (user_id, video_id, content, created_at)
SELECT c.col1, v.id, c.col3, now() - interval '1 hour'
FROM (VALUES
  ('a2222222-2222-2222-2222-222222222222'::uuid, 'Incredible six at Narendra Modi Stadium!'::text, 'What a six! The crowd reaction is everything!'::text),
  ('a3333333-3333-3333-3333-333333333333'::uuid, 'Incredible six at Narendra Modi Stadium!'::text, 'I was there! The atmosphere was electric!'::text),
  ('a5555555-5555-5555-5555-555555555555'::uuid, 'Folk dance performance that will amaze you'::text, 'This is amazing! Indian folk dance is so rich.'::text),
  ('a1111111-1111-1111-1111-111111111111'::uuid, 'Jaipur street food - you have to try this!'::text, 'The kachori there is the best I have ever had!'::text),
  ('a4444444-4444-4444-4444-444444444444'::uuid, 'Morning yoga routine for beginners'::text, 'Just tried this routine. Feeling amazing! Thank you!'::text),
  ('a6666666-6666-6666-6666-666666666666'::uuid, 'Monsoon clouds over the Western Ghats'::text, 'This is breathtaking! Adding to my travel list.'::text)
) AS c(col1, col2, col3)
JOIN videos v ON v.title = c.col2
ON CONFLICT DO NOTHING;
