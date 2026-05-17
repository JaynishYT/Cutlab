const KEY = process.env.REACT_APP_GIPHY_API_KEY?.trim();

export interface GiphySticker {
  id: string;
  url: string;
  preview: string;
  title: string;
}

function mapSticker(s: {
  id: string;
  title: string;
  images: {
    fixed_height_small?: { url: string };
    preview_gif?: { url: string };
    downsized_small?: { url: string };
  };
}): GiphySticker {
  return {
    id: s.id,
    url: s.images.fixed_height_small?.url ?? s.images.downsized_small?.url ?? '',
    preview: s.images.preview_gif?.url ?? s.images.fixed_height_small?.url ?? '',
    title: s.title || 'sticker',
  };
}

async function fetchStickers(endpoint: string): Promise<GiphySticker[]> {
  if (!KEY) {
    throw new Error('Missing REACT_APP_GIPHY_API_KEY in .env');
  }
  const res = await fetch(endpoint);
  const data = await res.json();
  if (data.meta?.status !== 200) {
    throw new Error(data.meta?.msg || `Giphy API error (${res.status})`);
  }
  if (!Array.isArray(data.data)) return [];
  return data.data.map(mapSticker).filter((s: GiphySticker) => s.url);
}

export async function searchStickers(query: string): Promise<GiphySticker[]> {
  const q = encodeURIComponent(query.trim());
  return fetchStickers(
    `https://api.giphy.com/v1/stickers/search?api_key=${KEY}&q=${q}&limit=20&rating=g`
  );
}

export async function trendingStickers(): Promise<GiphySticker[]> {
  return fetchStickers(
    `https://api.giphy.com/v1/stickers/trending?api_key=${KEY}&limit=20&rating=g`
  );
}
