const SAMPLE_VIDEOS = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
];

function hashId(value: string): number {
  return [...value].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

export function isPlayableVideoUrl(url?: string | null): boolean {
  if (!url) return false;
  const path = url.split('?')[0].toLowerCase();
  return (
    url.startsWith('file://') ||
    path.endsWith('.mp4') ||
    path.endsWith('.mov') ||
    path.endsWith('.m4v') ||
    path.endsWith('.webm') ||
    path.endsWith('.m3u8')
  );
}

export function getPlayableVideoUrl(id: string, videoUrl?: string | null): string {
  if (isPlayableVideoUrl(videoUrl)) return videoUrl as string;
  return SAMPLE_VIDEOS[hashId(id) % SAMPLE_VIDEOS.length];
}
