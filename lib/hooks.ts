import { useEffect, useState, useCallback } from 'react';
import { supabase } from './supabase';
import { VideoWithProfile, SubscriptionPlan, UserSubscription, UserWallet, WalletTransaction, Category } from './types';
import { demoCategories, demoVideos } from './demo-data';

async function hydrateVideos(rows: Record<string, unknown>[]): Promise<VideoWithProfile[]> {
  if (rows.length === 0) return [];
  const userIds = [...new Set(rows.map((row) => row.user_id).filter((id): id is string => typeof id === 'string'))];
  const categoryIds = [...new Set(rows.map((row) => row.category_id).filter((id): id is string => typeof id === 'string'))];
  const [{ data: profiles }, { data: categories }] = await Promise.all([
    userIds.length ? supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', userIds) : Promise.resolve({ data: [] }),
    categoryIds.length ? supabase.from('categories').select('id, name, slug, color').in('id', categoryIds) : Promise.resolve({ data: [] }),
  ]);
  const profileMap = new Map((profiles || []).map((profile: any) => [profile.user_id, profile]));
  const categoryMap = new Map((categories || []).map((category: any) => [category.id, category]));
  return rows.map((row) => ({
    ...row,
    profiles: profileMap.get(row.user_id as string) || null,
    categories: categoryMap.get(row.category_id as string) || null,
  })) as unknown as VideoWithProfile[];
}

export function useVideos(categorySlug?: string) {
  const [videos, setVideos] = useState<VideoWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('videos').select('*').eq('is_public', true).order('created_at', { ascending: false }).limit(50);
      if (categorySlug) {
        const { data: category } = await supabase.from('categories').select('id').eq('slug', categorySlug).maybeSingle();
        if (category) query = query.eq('category_id', category.id);
      }
      const { data, error: queryError } = await query;
      if (queryError) throw queryError;
      const hydrated = await hydrateVideos((data || []) as unknown as Record<string, unknown>[]);
      setVideos(hydrated.length ? hydrated : demoVideos.filter((video) => !categorySlug || video.categories?.slug === categorySlug));
    } catch (err: any) {
      setError(err.message || 'Unable to load reels');
      setVideos(demoVideos.filter((video) => !categorySlug || video.categories?.slug === categorySlug));
    } finally {
      setLoading(false);
    }
  }, [categorySlug]);

  useEffect(() => { fetchVideos(); }, [fetchVideos]);
  return { videos, loading, error, refetch: fetchVideos };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.resolve(supabase.from('categories').select('*').order('sort_order')).then(({ data }) => {
      setCategories((data as Category[])?.length ? data as Category[] : demoCategories);
      setLoading(false);
    }).catch(() => { setCategories(demoCategories); setLoading(false); });
  }, []);
  return { categories, loading };
}

export function useSubscriptionPlans() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.resolve(supabase.from('subscription_plans').select('*').eq('is_active', true).order('sort_order')).then(({ data }) => {
      setPlans((data as SubscriptionPlan[]) || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);
  return { plans, loading };
}

export function useUserSubscription(userId?: string) {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    Promise.resolve(supabase.from('user_subscriptions').select('*, subscription_plans(*)').eq('user_id', userId).eq('is_active', true).order('created_at', { ascending: false }).limit(1)).then(({ data }) => {
      setSubscription((data?.[0] as unknown as UserSubscription) || null);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [userId]);
  return { subscription, loading };
}

export function useUserWallet(userId?: string) {
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const refetch = useCallback(async () => {
    if (!userId) { setLoading(false); return; }
    const [walletRes, txRes] = await Promise.all([
      supabase.from('user_wallets').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('wallet_transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    ]);
    setWallet(walletRes.data as UserWallet | null);
    setTransactions((txRes.data as WalletTransaction[]) || []);
    setLoading(false);
  }, [userId]);
  useEffect(() => { refetch(); }, [refetch]);
  return { wallet, transactions, loading, refetch };
}

export function useUserVideos(userId?: string) {
  const [videos, setVideos] = useState<VideoWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const refetch = useCallback(async () => {
    if (!userId) { setVideos([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase.from('videos').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (!error) setVideos(await hydrateVideos((data || []) as unknown as Record<string, unknown>[]));
    setLoading(false);
  }, [userId]);
  useEffect(() => { refetch(); }, [refetch]);
  return { videos, loading, refetch };
}

export function formatViews(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

export function formatTimeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export function formatDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;
}

export function formatCurrency(amount: number): string {
  return `\u20B9${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}
