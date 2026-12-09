/*
# Add secure view tracking

1. Changes
- Adds `record_video_view(video_id)` to increment a reel's view count and upsert the signed-in viewer's watch history.

2. Security
- The function uses the authenticated session identity for watch history.
- It only increments an existing public reel and is callable by authenticated users.
- Anonymous users can still read public reels but cannot write watch history.
*/

CREATE OR REPLACE FUNCTION public.record_video_view(p_video_id uuid)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count bigint;
BEGIN
  UPDATE public.videos
  SET view_count = view_count + 1
  WHERE id = p_video_id AND is_public = true
  RETURNING view_count INTO v_count;
  IF v_count IS NULL THEN RAISE EXCEPTION 'Video unavailable'; END IF;
  IF auth.uid() IS NOT NULL THEN
    INSERT INTO public.watch_history (user_id, video_id, watched_at)
    VALUES (auth.uid(), p_video_id, now())
    ON CONFLICT (user_id, video_id) DO UPDATE SET watched_at = now();
  END IF;
  RETURN v_count;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.record_video_view(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_video_view(uuid) TO authenticated;
