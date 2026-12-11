export interface QrChannelDefinition {
  id: string;
  slug: string;
  label: string;
  description: string;
  utmMedium: string;
  utmCampaign: string;
  defaultDelivery?: 'delivery' | 'store' | 'call';
}

export const QR_PRODUCTION_ORIGIN = 'https://adigo.organicvn.com';

export const QR_CHANNELS: QrChannelDefinition[] = [
  {
    id: 'general',
    slug: '',
    label: 'Mã QR chung',
    description: 'Dùng cho ấn phẩm truyền thông, tờ rơi, Zalo OA hoặc giới thiệu chung.',
    utmMedium: 'offline',
    utmCampaign: 'qr_general',
  },
  {
    id: 'packaging',
    slug: 'bao-bi',
    label: 'Tem bao bì sản phẩm',
    description: 'In trực tiếp lên tem nhãn hoặc hộp sản phẩm Organic Việt Nam.',
    utmMedium: 'packaging',
    utmCampaign: 'qr_bao_bi',
  },
  {
    id: 'store',
    slug: 'diem-ban',
    label: 'Tại điểm bán / Quầy kệ',
    description: 'Tự động chọn sẵn hình thức "Nhận tại điểm bán" khi khách quét.',
    utmMedium: 'pos',
    utmCampaign: 'qr_diem_ban',
    defaultDelivery: 'store',
  },
  {
    id: 'standee',
    slug: 'standee',
    label: 'Standee & Sự kiện',
    description: 'Đặt trên standee, bàn trưng bày hoặc hội chợ giới thiệu sản phẩm.',
    utmMedium: 'standee',
    utmCampaign: 'qr_standee',
  },
];

const CHANNEL_BY_SLUG = new Map<string, QrChannelDefinition>(
  QR_CHANNELS.filter((c) => c.slug).map((c) => [c.slug, c])
);

/**
 * Resolves `/qr` or `/qr/:channel` to the mobile-first `/dat-mua` target path
 * with campaign tracking query parameters preserved.
 * Returns null if the pathname is not a QR redirect route.
 */
export function resolveQrRedirectPath(pathname: string, rawSearch = ''): string | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized !== '/qr' && !normalized.startsWith('/qr/')) {
    return null;
  }

  const rawSlug = normalized === '/qr' ? '' : normalized.slice(4).toLowerCase();
  if (rawSlug.includes('/')) {
    return null;
  }

  // Sanitize dynamic slugs so arbitrary channels like /qr/hoi-cho-t12 work safely
  const safeSlug = rawSlug && /^[a-z0-9_-]{1,40}$/.test(rawSlug) ? rawSlug : '';
  const preset = safeSlug ? CHANNEL_BY_SLUG.get(safeSlug) : QR_CHANNELS[0];

  const params = new URLSearchParams(rawSearch.startsWith('?') ? rawSearch.slice(1) : rawSearch);
  if (!params.get('entry')) {
    params.set('entry', 'qr_scan');
  }
  if (!params.get('utm_source')) {
    params.set('utm_source', 'qr');
  }
  if (!params.get('utm_medium')) {
    params.set('utm_medium', preset?.utmMedium || 'offline');
  }
  if (!params.get('utm_campaign')) {
    params.set(
      'utm_campaign',
      preset?.utmCampaign || (safeSlug ? `qr_${safeSlug.replace(/-/g, '_')}` : 'qr_general')
    );
  }
  if (preset?.defaultDelivery && !params.get('delivery')) {
    params.set('delivery', preset.defaultDelivery);
  }

  return `/dat-mua?${params.toString()}`;
}

export function buildQrShortUrl(origin: string, slug: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return slug ? `${cleanOrigin}/qr/${slug}` : `${cleanOrigin}/qr`;
}
