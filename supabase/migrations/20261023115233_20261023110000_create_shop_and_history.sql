/*
# Add secure Shop listings, purchases, and watch history

1. New Tables
- `marketplace_listings` stores premium video offers owned by the creator.
- `video_purchases` stores a buyer's completed pay-to-watch or ownership purchase.
- `watch_history` stores the latest watched time for each signed-in viewer and reel.

2. Shop behavior
- A creator can list a reel as `pay_to_watch` or `ownership` and choose its price.
- Prices are read and checked by the database purchase function, never trusted from the client.
- Pay-to-watch purchases grant access without changing the creator.
- Ownership purchases transfer the reel to the buyer and deactivate the listing.
- Purchases debit the buyer wallet and create a wallet transaction atomically inside one database function.

3. Security
- All new tables have row level security enabled.
- Listings are publicly readable only when active; sellers control only their own listings.
- Purchases and watch history are readable only by their authenticated owner.
- The purchase function derives the buyer from `auth.uid()`, locks the listing and wallet, validates the price and balance, and is not callable by anon.
- The account deletion function can only be called by an authenticated user and deletes that user's auth record, allowing existing cascades to remove their data.

4. Important Notes
- Existing tables and columns are unchanged.
- The frontend inserts listings without a seller id so the database supplies the signed-in owner.
*/

CREATE TABLE IF NOT EXISTS public.marketplace_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id uuid NOT NULL UNIQUE REFERENCES public.videos(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_type text NOT NULL CHECK (listing_type IN ('pay_to_watch', 'ownership')),
  price numeric(10,2) NOT NULL CHECK (price > 0 AND price <= 1000000),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.video_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.marketplace_listings(id) ON DELETE RESTRICT,
  video_id uuid NOT NULL REFERENCES public.videos(id) ON DELETE RESTRICT,
  buyer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  purchase_type text NOT NULL CHECK (purchase_type IN ('pay_to_watch', 'ownership')),
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(listing_id, buyer_id)
);

CREATE TABLE IF NOT EXISTS public.watch_history (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id uuid NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
  watched_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, video_id)
);

ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watch_history ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.marketplace_listings TO anon, authenticated;
GRANT INSERT (video_id, listing_type, price) ON public.marketplace_listings TO authenticated;
GRANT UPDATE (price, is_active, updated_at) ON public.marketplace_listings TO authenticated;
GRANT DELETE ON public.marketplace_listings TO authenticated;
GRANT SELECT ON public.video_purchases TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.watch_history TO authenticated;

DROP POLICY IF EXISTS "select_active_marketplace_listings" ON public.marketplace_listings;
CREATE POLICY "select_active_marketplace_listings" ON public.marketplace_listings
  FOR SELECT TO anon, authenticated USING (is_active = true OR auth.uid() = seller_id);
DROP POLICY IF EXISTS "insert_own_marketplace_listing" ON public.marketplace_listings;
CREATE POLICY "insert_own_marketplace_listing" ON public.marketplace_listings
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = seller_id AND EXISTS (SELECT 1 FROM public.videos WHERE videos.id = video_id AND videos.user_id = auth.uid()));
DROP POLICY IF EXISTS "update_own_marketplace_listing" ON public.marketplace_listings;
CREATE POLICY "update_own_marketplace_listing" ON public.marketplace_listings
  FOR UPDATE TO authenticated USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);
DROP POLICY IF EXISTS "delete_own_marketplace_listing" ON public.marketplace_listings;
CREATE POLICY "delete_own_marketplace_listing" ON public.marketplace_listings
  FOR DELETE TO authenticated USING (auth.uid() = seller_id);

DROP POLICY IF EXISTS "select_own_video_purchases" ON public.video_purchases;
CREATE POLICY "select_own_video_purchases" ON public.video_purchases
  FOR SELECT TO authenticated USING (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "select_own_watch_history" ON public.watch_history;
CREATE POLICY "select_own_watch_history" ON public.watch_history
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_watch_history" ON public.watch_history;
CREATE POLICY "insert_own_watch_history" ON public.watch_history
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_watch_history" ON public.watch_history;
CREATE POLICY "update_own_watch_history" ON public.watch_history
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_watch_history" ON public.watch_history;
CREATE POLICY "delete_own_watch_history" ON public.watch_history
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.purchase_marketplace_listing(p_listing_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_buyer uuid := auth.uid();
  v_listing public.marketplace_listings%ROWTYPE;
  v_balance numeric(10,2);
BEGIN
  IF v_buyer IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO v_listing FROM public.marketplace_listings WHERE id = p_listing_id AND is_active = true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Listing unavailable'; END IF;
  IF v_listing.seller_id = v_buyer THEN RAISE EXCEPTION 'Cannot purchase your own listing'; END IF;
  IF EXISTS (SELECT 1 FROM public.video_purchases WHERE listing_id = p_listing_id AND buyer_id = v_buyer) THEN RAISE EXCEPTION 'Already purchased'; END IF;
  SELECT balance INTO v_balance FROM public.user_wallets WHERE user_id = v_buyer FOR UPDATE;
  IF v_balance IS NULL OR v_balance < v_listing.price THEN RAISE EXCEPTION 'Insufficient wallet balance'; END IF;
  UPDATE public.user_wallets SET balance = balance - v_listing.price, updated_at = now() WHERE user_id = v_buyer;
  INSERT INTO public.wallet_transactions (user_id, amount, type, description, reference_id)
    VALUES (v_buyer, v_listing.price, 'debit', 'Shop purchase', p_listing_id::text);
  INSERT INTO public.video_purchases (listing_id, video_id, buyer_id, purchase_type, amount)
    VALUES (v_listing.id, v_listing.video_id, v_buyer, v_listing.listing_type, v_listing.price);
  IF v_listing.listing_type = 'ownership' THEN
    UPDATE public.videos SET user_id = v_buyer WHERE id = v_listing.video_id AND user_id = v_listing.seller_id;
    UPDATE public.marketplace_listings SET is_active = false, updated_at = now() WHERE id = v_listing.id;
  END IF;
  RETURN jsonb_build_object('video_id', v_listing.video_id, 'purchase_type', v_listing.listing_type, 'amount', v_listing.price);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.purchase_marketplace_listing(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.purchase_marketplace_listing(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;
REVOKE EXECUTE ON FUNCTION public.delete_my_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;

CREATE INDEX IF NOT EXISTS idx_marketplace_active ON public.marketplace_listings (is_active, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_video_purchases_buyer ON public.video_purchases (buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_watch_history_user ON public.watch_history (user_id, watched_at DESC);
