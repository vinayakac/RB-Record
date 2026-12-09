export interface Profile {
  id: string;
  user_id: string;
  display_name: string;
  username: string | null;
  bio: string;
  avatar_url: string;
  banner_url: string;
  channel_name: string;
  followers_count: number;
  following_count: number;
  total_views: number;
  is_verified: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon_name: string;
  color: string;
  sort_order: number;
}

export interface Video {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category_id: string | null;
  video_url: string;
  thumbnail_url: string;
  duration_seconds: number;
  view_count: number;
  like_count: number;
  comment_count: number;
  location_lat: number | null;
  location_lng: number | null;
  location_name: string;
  hashtags: string[];
  is_public: boolean;
  created_at: string;
}

export interface VideoWithProfile extends Video {
  profiles: Pick<Profile, 'display_name' | 'username' | 'avatar_url' | 'is_verified'> | null;
  categories: Pick<Category, 'name' | 'slug' | 'color'> | null;
}

export interface Like {
  id: string;
  user_id: string;
  video_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  video_id: string;
  content: string;
  created_at: string;
  profiles: Pick<Profile, 'display_name' | 'avatar_url' | 'username'> | null;
}

export interface Follow {
  id: string;
  follower_id: string;
  followee_id: string;
  created_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  max_duration_seconds: number;
  monthly_price: number;
  overage_per_minute: number;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  plan_id: string;
  started_at: string;
  expires_at: string | null;
  is_active: boolean;
  subscription_plans: SubscriptionPlan | null;
}

export interface MarketplaceListing {
  id: string;
  video_id: string;
  seller_id: string;
  listing_type: 'pay_to_watch' | 'ownership';
  price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  videos: Pick<Video, 'id' | 'title' | 'thumbnail_url' | 'duration_seconds' | 'view_count' | 'created_at'> | null;
  seller: Pick<Profile, 'display_name' | 'username' | 'avatar_url' | 'is_verified'> | null;
}

export interface WalletTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  reference_id: string;
  created_at: string;
}

export interface UserWallet {
  id: string;
  user_id: string;
  balance: number;
  updated_at: string;
}

export interface CouponCode {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  max_uses: number;
  used_count: number;
  is_active: boolean;
  expires_at: string | null;
}

export const CATEGORIES = [
  { name: 'Sports', slug: 'sports', iconName: 'Trophy', color: '#FF6B35' },
  { name: 'Entertainment', slug: 'entertainment', iconName: 'Clapperboard', color: '#E84855' },
  { name: 'Education', slug: 'education', iconName: 'GraduationCap', color: '#2563EB' },
  { name: 'Weather', slug: 'weather', iconName: 'CloudSun', color: '#0891B2' },
  { name: 'Special', slug: 'special', iconName: 'Sparkles', color: '#7C3AED' },
] as const;
