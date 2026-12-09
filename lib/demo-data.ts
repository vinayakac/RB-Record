import { Category, VideoWithProfile } from './types';

export const demoCategories: Category[] = [
  { id: 'demo-sports', name: 'Sports', slug: 'sports', icon_name: 'Trophy', color: '#FF6B35', sort_order: 1 },
  { id: 'demo-entertainment', name: 'Entertainment', slug: 'entertainment', icon_name: 'Clapperboard', color: '#E84855', sort_order: 2 },
  { id: 'demo-education', name: 'Education', slug: 'education', icon_name: 'GraduationCap', color: '#2563EB', sort_order: 3 },
  { id: 'demo-weather', name: 'Weather', slug: 'weather', icon_name: 'CloudSun', color: '#0891B2', sort_order: 4 },
  { id: 'demo-special', name: 'Special', slug: 'special', icon_name: 'Sparkles', color: '#D97706', sort_order: 5 },
];

const demoProfiles = {
  arjun: { display_name: 'Arjun Sports', username: 'arjun_sports', avatar_url: '', is_verified: true },
  priya: { display_name: 'Priya Dance', username: 'priya_dance', avatar_url: '', is_verified: true },
  vicky: { display_name: 'Vicky Travel', username: 'vicky_travel', avatar_url: '', is_verified: true },
  sneha: { display_name: 'Sneha Yoga', username: 'sneha_yoga', avatar_url: '', is_verified: false },
  karan: { display_name: 'Karan City Life', username: 'karan_city', avatar_url: '', is_verified: false },
};

const thumbnails = {
  cricket: 'https://images.pexels.com/photos/36230651/pexels-photo-36230651.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  dance: 'https://images.pexels.com/photos/12327992/pexels-photo-12327992.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  yoga: 'https://images.pexels.com/photos/2985098/pexels-photo-2985098.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  monsoon: 'https://images.pexels.com/photos/37026801/pexels-photo-37026801.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  city: 'https://images.pexels.com/photos/11718450/pexels-photo-11718450.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

const sampleVideos = {
  cricket: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  dance: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  yoga: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  monsoon: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  city: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
};

export const demoVideos: VideoWithProfile[] = [
  { id: 'demo-cricket', user_id: 'demo-arjun', title: 'Incredible six at Narendra Modi Stadium!', description: 'The crowd went wild when this six was hit.', category_id: 'demo-sports', video_url: sampleVideos.cricket, thumbnail_url: thumbnails.cricket, duration_seconds: 45, view_count: 285000, like_count: 12500, comment_count: 340, location_lat: 23.0225, location_lng: 72.5714, location_name: 'Ahmedabad, Gujarat', hashtags: ['cricket', 'six', 'stadium'], is_public: true, created_at: new Date(Date.now() - 7200000).toISOString(), profiles: demoProfiles.arjun, categories: demoCategories[0] },
  { id: 'demo-dance', user_id: 'demo-priya', title: 'Folk dance performance that will amaze you', description: 'Three performers deliver an unforgettable routine.', category_id: 'demo-entertainment', video_url: sampleVideos.dance, thumbnail_url: thumbnails.dance, duration_seconds: 52, view_count: 520000, like_count: 24000, comment_count: 890, location_lat: 28.6139, location_lng: 77.209, location_name: 'New Delhi, Delhi', hashtags: ['dance', 'folk', 'performance'], is_public: true, created_at: new Date(Date.now() - 10800000).toISOString(), profiles: demoProfiles.priya, categories: demoCategories[1] },
  { id: 'demo-yoga', user_id: 'demo-sneha', title: 'Morning yoga routine for beginners', description: 'A simple routine to start your day with energy.', category_id: 'demo-education', video_url: sampleVideos.yoga, thumbnail_url: thumbnails.yoga, duration_seconds: 60, view_count: 165000, like_count: 7200, comment_count: 190, location_lat: 15.2993, location_lng: 74.124, location_name: 'Goa, India', hashtags: ['yoga', 'beginners', 'wellness'], is_public: true, created_at: new Date(Date.now() - 21600000).toISOString(), profiles: demoProfiles.sneha, categories: demoCategories[2] },
  { id: 'demo-monsoon', user_id: 'demo-vicky', title: 'Monsoon clouds over the Western Ghats', description: 'Clouds roll over lush green valleys in this weather reel.', category_id: 'demo-weather', video_url: sampleVideos.monsoon, thumbnail_url: thumbnails.monsoon, duration_seconds: 50, view_count: 680000, like_count: 31000, comment_count: 1200, location_lat: 18.1124, location_lng: 74.521, location_name: 'Sahyadri Hills, Maharashtra', hashtags: ['monsoon', 'clouds', 'nature'], is_public: true, created_at: new Date(Date.now() - 3600000).toISOString(), profiles: demoProfiles.vicky, categories: demoCategories[3] },
  { id: 'demo-city', user_id: 'demo-karan', title: 'City traffic at night — light trails', description: 'Long exposure turns a busy highway into a painting.', category_id: 'demo-special', video_url: sampleVideos.city, thumbnail_url: thumbnails.city, duration_seconds: 45, view_count: 156000, like_count: 6800, comment_count: 210, location_lat: 22.5675, location_lng: 88.37, location_name: 'Kolkata, West Bengal', hashtags: ['night', 'traffic', 'lights'], is_public: true, created_at: new Date(Date.now() - 25200000).toISOString(), profiles: demoProfiles.karan, categories: demoCategories[4] },
];
