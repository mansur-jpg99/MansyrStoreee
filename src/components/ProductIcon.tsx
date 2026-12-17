import { useEffect, useState } from 'react';

interface ProductIconProps {
  iconKey: string;
  productId?: string;
  productName?: string;
  category?: string;
  size?: 'sm' | 'md' | 'lg';
}

interface BrandLogoEntry {
  key: string;
  label: string;
  src: string;
  isAppTile?: boolean;
}

export const BRAND_LOGO_MAP: Record<string, BrandLogoEntry> = {
  'alight-motion': {
    key: 'alight-motion',
    label: 'Alight Motion',
    src: '/logos/alight-motion.png',
    isAppTile: true,
  },
  bstation: {
    key: 'bstation',
    label: 'Bstation / Bilibili',
    src: '/logos/bstation.png',
    isAppTile: true,
  },
  canva: {
    key: 'canva',
    label: 'Canva',
    src: '/logos/canva.svg',
  },
  capcut: {
    key: 'capcut',
    label: 'CapCut',
    src: '/logos/capcut.svg',
  },
  'disney-plus': {
    key: 'disney-plus',
    label: 'Disney+ Hotstar',
    src: '/logos/disney-plus.svg',
  },
  gemini: {
    key: 'gemini',
    label: 'Google Gemini',
    src: '/logos/gemini.svg',
  },
  chatgpt: {
    key: 'chatgpt',
    label: 'ChatGPT / OpenAI',
    src: '/logos/chatgpt.svg',
  },
  getcontact: {
    key: 'getcontact',
    label: 'Getcontact',
    src: '/logos/getcontact.png',
    isAppTile: true,
  },
  'hbo-max': {
    key: 'hbo-max',
    label: 'HBO Max',
    src: '/logos/hbo-max.svg',
  },
  iqiyi: {
    key: 'iqiyi',
    label: 'iQIYI',
    src: '/logos/iqiyi.png',
    isAppTile: true,
  },
  loklok: {
    key: 'loklok',
    label: 'LokLok',
    src: '/logos/loklok.png',
    isAppTile: true,
  },
  meitu: {
    key: 'meitu',
    label: 'Meitu',
    src: '/logos/meitu.png',
    isAppTile: true,
  },
  netflix: {
    key: 'netflix',
    label: 'Netflix',
    src: '/logos/netflix.svg',
  },
  'prime-video': {
    key: 'prime-video',
    label: 'Amazon Prime Video',
    src: '/logos/prime-video.svg',
  },
  spotify: {
    key: 'spotify',
    label: 'Spotify',
    src: '/logos/spotify.svg',
  },
  vidio: {
    key: 'vidio',
    label: 'Vidio',
    src: '/logos/vidio.png',
    isAppTile: true,
  },
  viu: {
    key: 'viu',
    label: 'Viu',
    src: '/logos/viu.png',
    isAppTile: true,
  },
  wetv: {
    key: 'wetv',
    label: 'WeTV',
    src: '/logos/wetv.png',
    isAppTile: true,
  },
  wink: {
    key: 'wink',
    label: 'Wink',
    src: '/logos/wink.png',
    isAppTile: true,
  },
  youtube: {
    key: 'youtube',
    label: 'YouTube',
    src: '/logos/youtube.svg',
  },
  zoom: {
    key: 'zoom',
    label: 'Zoom',
    src: '/logos/zoom.svg',
  },
};

export const BRAND_LOGO_OPTIONS: { key: string; label: string }[] = [
  ...Object.values(BRAND_LOGO_MAP).map(({ key, label }) => ({ key, label })),
  { key: 'custom', label: 'Inisial Produk (Otomatis)' },
];

const PRODUCT_ID_TO_BRAND: Record<string, string> = {
  'alight-motion-premium': 'alight-motion',
  'bstation-premium': 'bstation',
  'canva-premium': 'canva',
  'capcut-pro': 'capcut',
  'disney-hotstar': 'disney-plus',
  'gemini-ai': 'gemini',
  'ai-chatgpt': 'chatgpt',
  'getcontact-premium': 'getcontact',
  'hbo-go-max': 'hbo-max',
  'iqiyi-vip': 'iqiyi',
  'loklok-vip-basic': 'loklok',
  'meitu-vip-plus': 'meitu',
  'netflix-premium': 'netflix',
  'amazon-prime-video': 'prime-video',
  'spotify-premium': 'spotify',
  'vidio-com-platinum': 'vidio',
  'viu-premium': 'viu',
  'wetv-premium': 'wetv',
  'wink-vip-plus': 'wink',
  'youtube-premium': 'youtube',
  'zoom-pro': 'zoom',
};

function resolveBrandLogo(
  iconKey?: string,
  productId?: string,
  productName?: string
): BrandLogoEntry | null {
  if (iconKey && BRAND_LOGO_MAP[iconKey]) {
    return BRAND_LOGO_MAP[iconKey];
  }

  if (productId && PRODUCT_ID_TO_BRAND[productId]) {
    const mapped = BRAND_LOGO_MAP[PRODUCT_ID_TO_BRAND[productId]];
    if (mapped) return mapped;
  }

  const normalized = (productName || '').toLowerCase();
  if (!normalized) return null;

  if (normalized.includes('alight motion')) return BRAND_LOGO_MAP['alight-motion'];
  if (normalized.includes('bstation') || normalized.includes('bilibili')) return BRAND_LOGO_MAP.bstation;
  if (normalized.includes('canva')) return BRAND_LOGO_MAP.canva;
  if (normalized.includes('capcut')) return BRAND_LOGO_MAP.capcut;
  if (normalized.includes('disney')) return BRAND_LOGO_MAP['disney-plus'];
  if (normalized.includes('gemini')) return BRAND_LOGO_MAP.gemini;
  if (normalized.includes('chatgpt') || normalized.includes('openai')) return BRAND_LOGO_MAP.chatgpt;
  if (normalized.includes('getcontact')) return BRAND_LOGO_MAP.getcontact;
  if (normalized.includes('hbo')) return BRAND_LOGO_MAP['hbo-max'];
  if (normalized.includes('iqiyi')) return BRAND_LOGO_MAP.iqiyi;
  if (normalized.includes('loklok')) return BRAND_LOGO_MAP.loklok;
  if (normalized.includes('meitu')) return BRAND_LOGO_MAP.meitu;
  if (normalized.includes('netflix')) return BRAND_LOGO_MAP.netflix;
  if (normalized.includes('prime video') || normalized.includes('amazon prime')) return BRAND_LOGO_MAP['prime-video'];
  if (normalized.includes('spotify')) return BRAND_LOGO_MAP.spotify;
  if (normalized.includes('vidio')) return BRAND_LOGO_MAP.vidio;
  if (normalized.includes('wetv') || normalized.includes('we tv')) return BRAND_LOGO_MAP.wetv;
  if (normalized.includes('viu')) return BRAND_LOGO_MAP.viu;
  if (normalized.includes('wink')) return BRAND_LOGO_MAP.wink;
  if (normalized.includes('youtube')) return BRAND_LOGO_MAP.youtube;
  if (normalized.includes('zoom')) return BRAND_LOGO_MAP.zoom;

  return null;
}

function getProductInitials(productName?: string, iconKey?: string): string {
  const source = (productName || iconKey || 'MS').trim();
  const words = source.replace(/[^a-zA-Z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase() || 'MS';
}

export function ProductIcon({
  iconKey,
  productId,
  productName,
  size = 'md',
}: ProductIconProps) {
  const logo = resolveBrandLogo(iconKey, productId, productName);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logo?.src]);

  const boxClass =
    size === 'lg'
      ? 'w-14 h-14 rounded-2xl p-2'
      : size === 'sm'
        ? 'w-9 h-9 rounded-xl p-1'
        : 'w-12 h-12 rounded-xl p-1.5';

  const textClass =
    size === 'lg' ? 'text-base' : size === 'sm' ? 'text-[11px]' : 'text-sm';

  return (
    <div
      className={`${boxClass} shrink-0 inline-flex items-center justify-center overflow-hidden bg-white border border-neutral-200 dark:border-neutral-700 shadow-xs`}
      aria-hidden="true"
    >
      {logo && !imgError ? (
        <img
          key={logo.src}
          src={logo.src}
          alt={logo.label}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className={`h-full w-full object-contain select-none ${logo.isAppTile ? 'rounded-lg' : ''}`}
        />
      ) : (
        <span
          className={`${textClass} font-extrabold tracking-tight text-[#1E45FB] select-none`}
        >
          {getProductInitials(productName, iconKey)}
        </span>
      )}
    </div>
  );
}
