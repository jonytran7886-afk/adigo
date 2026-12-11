export type CampaignHighlightIcon = 'award' | 'leaf' | 'layers' | 'shield' | 'utensils';
export type DeliveryOptionIcon = 'truck' | 'store' | 'phone';

export interface CampaignHighlight {
  id: string;
  iconName: CampaignHighlightIcon;
  label: string;
}

export interface CampaignDeliveryOption {
  id: string;
  value: 'Giao hàng tận nơi' | 'Nhận tại điểm bán' | 'Liên hệ để xác nhận';
  label: string;
  iconName: DeliveryOptionIcon;
}

export type PreorderVariantId = 'whole' | 'half' | 'live';

export interface CampaignProductVariant {
  id: PreorderVariantId;
  sku: string;
  name: string;
  shortDescription: string;
  unit: string;
  image: string;
  imageAlt: string;
  defaultQuantity: number;
}

export interface CampaignProductConfig {
  id: string;
  name: string;
  breedLabel: string;
  spec: string;
  shortDescription: string;
  unit: string;
  expectedWeightLabel: string;
  estimatedWeightKg: number | null;
  unitPrice: number | null;
  showPricingEstimate: boolean;
  pricePendingText: string;
  maxQuantityPerOrder: number;
}

export interface CampaignConfig {
  campaignId: string;
  enabled: boolean;
  startDate: string | null;
  endDate: string | null;
  sourceName: string;
  brandLogos: {
    organicVietnam: string;
    adigo: string;
    adigoIcon: string;
  };
  bannerContent: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    tagline: string;
    highlights: CampaignHighlight[];
    ctaLabel: string;
  };
  modalPreviewContent: {
    eyebrow: string;
    headline: string;
    breedLabel: string;
    breedValue: string;
    subheadline: string;
    tagline: string;
    highlights: CampaignHighlight[];
  };
  bannerMedia: {
    desktopWebp: string;
    desktopFallback: string;
    mobileWebp?: string;
    mobileFallback?: string;
    alt: string;
    width: number;
    height: number;
  };
  modalAssets: {
    chickenPhoto: string;
    roosterPhoto: string;
    roosterCaption: string;
    henPhoto: string;
    henCaption: string;
    farmLandscape: string;
    farmCaption: string;
    productCardThumbnail: string;
  };
  product: CampaignProductConfig;
  productVariants: CampaignProductVariant[];
  deliveryOptions: CampaignDeliveryOption[];
  formCopy: {
    title: string;
    subtitle: string;
    productSectionTitle: string;
    productSectionHint: string;
    customerSectionTitle: string;
    summaryTitle: string;
    consentLabel: string;
    submitLabel: string;
    submittingLabel: string;
    privacyLinkLabel: string;
    privacyTitle: string;
    privacySummary: string;
    retentionNotice: string;
  };
  successCopy: {
    title: string;
    message: string;
    ctaLabel: string;
  };
  apiEndpoint: string;
}

export const CAMPAIGN_CONFIG: CampaignConfig = {
  campaignId: 'CHICKEN-PREORDER',
  enabled: true,
  startDate: null,
  endDate: null,
  sourceName: 'ADIGO Landing Page',
  brandLogos: {
    organicVietnam: '/assets/organic-vietnam-logo.png',
    adigo: '/assets/aistudio/ADIGO_Ngang_2400px_872a9a4e.png',
    adigoIcon: '/assets/aistudio/ADIGO_Icon_Nen_Trang_512_4639cde4.png',
  },
  bannerContent: {
    eyebrow: 'Sản phẩm từ Organic Việt Nam',
    headline: 'GÀ THIÊN THẢO',
    subheadline: 'Được nuôi dưỡng theo mô hình thảo dược',
    tagline: 'Từ vùng nuôi đến bàn ăn gia đình',
    highlights: [
      { id: 'breed', iconName: 'award', label: 'Giống gà Kiến' },
      { id: 'herbal-model', iconName: 'leaf', label: 'Mô hình thảo dược' },
      { id: 'multi-spec', iconName: 'layers', label: 'Đa dạng quy cách' },
    ],
    ctaLabel: 'Đặt trước ngay',
  },
  modalPreviewContent: {
    eyebrow: 'Sản phẩm từ Organic Việt Nam',
    headline: 'GÀ THIÊN THẢO',
    breedLabel: 'Giống gà',
    breedValue: 'Gà Kiến',
    subheadline: 'Được nuôi dưỡng theo mô hình thảo dược',
    tagline: 'Từ vùng nuôi đến bàn ăn gia đình.',
    highlights: [
      { id: 'breed', iconName: 'award', label: 'Giống gà Kiến' },
      { id: 'herbal-model', iconName: 'leaf', label: 'Mô hình thảo dược' },
      { id: 'multi-spec', iconName: 'layers', label: 'Đa dạng quy cách' },
    ],
  },
  bannerMedia: {
    desktopWebp: '/src/assets/images/breed_ga_kien_1795658558247.webp',
    desktopFallback: '/src/assets/images/breed_ga_kien_1795658558247.jpg',
    mobileWebp: '',
    mobileFallback: '',
    alt: 'Gà Kiến trên đồng cỏ tại vùng nuôi Organic Việt Nam',
    width: 1376,
    height: 768,
  },
  modalAssets: {
    chickenPhoto: '/src/assets/images/breed_ga_kien_1795658558247.webp',
    roosterPhoto: '/src/assets/images/breed_ga_kien_1795658558247.webp',
    roosterCaption: 'Gà Kiến trống',
    henPhoto: '/src/assets/images/ga_kien_mai_1796958862214.webp',
    henCaption: 'Gà Kiến mái',
    farmLandscape: '/src/assets/images/herbal_chicken_farm_1795655112377.webp',
    farmCaption: 'Vùng nuôi Organic Việt Nam',
    productCardThumbnail: '/src/assets/images/chicken_whole_vacuum_pack_1795655111694.webp',
  },
  product: {
    id: 'GA-THIEN-THAO',
    name: 'Gà Thiên Thảo',
    breedLabel: 'Giống gà Kiến',
    spec: 'Gà nguyên con',
    shortDescription: 'Gà được làm sạch, đóng gói nguyên con.',
    unit: 'con',
    expectedWeightLabel: 'Đa dạng quy cách',
    estimatedWeightKg: null,
    unitPrice: null,
    showPricingEstimate: false,
    pricePendingText: 'Sẽ được thông báo khi xác nhận đơn hàng',
    maxQuantityPerOrder: 50,
  },
  productVariants: [
    {
      id: 'whole',
      sku: 'GTT-WHOLE',
      name: 'Gà nguyên con',
      shortDescription: 'Gà được làm sạch, đóng gói nguyên con.',
      unit: 'con',
      image: '/src/assets/images/chicken_whole_vacuum_pack_1795655111694.webp',
      imageAlt: 'Gà Thiên Thảo nguyên con đã làm sạch, đóng gói nguyên con',
      defaultQuantity: 1,
    },
    {
      id: 'half',
      sku: 'GTT-HALF',
      name: 'Gà 1/2 con',
      shortDescription: 'Gà được làm sạch, chia nửa con, gồm đùi, cánh và lườn.',
      unit: 'phần',
      image: '/src/assets/images/ga_thien_thao_half_cut_1796958861590.webp',
      imageAlt: 'Gà Thiên Thảo 1/2 con đã làm sạch gồm đùi, cánh và lườn',
      defaultQuantity: 0,
    },
    {
      id: 'live',
      sku: 'GTT-LIVE',
      name: 'Gà sống nguyên con',
      shortDescription: 'Gà Kiến chưa qua sơ chế.',
      unit: 'con',
      image: '/src/assets/images/breed_ga_kien_1795658558247.webp',
      imageAlt: 'Gà Kiến sống nguyên con chưa qua sơ chế',
      defaultQuantity: 0,
    },
  ],
  deliveryOptions: [
    {
      id: 'delivery',
      value: 'Giao hàng tận nơi',
      label: 'Giao hàng tận nơi',
      iconName: 'truck',
    },
    {
      id: 'store',
      value: 'Nhận tại điểm bán',
      label: 'Nhận tại điểm bán',
      iconName: 'store',
    },
    {
      id: 'call',
      value: 'Liên hệ để xác nhận',
      label: 'Liên hệ để xác nhận',
      iconName: 'phone',
    },
  ],
  formCopy: {
    title: 'Đặt trước Gà Thiên Thảo',
    subtitle: 'Lựa chọn quy cách phù hợp với nhu cầu sử dụng của bạn.',
    productSectionTitle: 'Lựa chọn quy cách',
    productSectionHint: 'Có thể chọn nhiều quy cách',
    customerSectionTitle: 'Thông tin đặt hàng',
    summaryTitle: 'Thông tin đặt trước',
    consentLabel:
      'Tôi đồng ý với Chính sách bảo mật và đồng ý để ADIGO, Organic Việt Nam liên hệ xác nhận thông tin đặt trước.',
    submitLabel: 'Xác nhận đặt trước',
    submittingLabel: 'Đang ghi nhận yêu cầu đặt trước...',
    privacyLinkLabel: 'Chính sách bảo mật',
    privacyTitle: 'Chính sách bảo mật & Lưu trữ dữ liệu đặt trước',
    privacySummary:
      'Thông tin cá nhân (họ tên, số điện thoại, địa chỉ nhận hàng) chỉ được sử dụng để đội ngũ ADIGO và Organic Việt Nam liên hệ xác nhận yêu cầu đặt trước, báo giá chính thức và điều phối giao nhận.',
    retentionNotice:
      'Dữ liệu được lưu trữ bảo mật nội bộ và tự động rà soát/ẩn danh sau tối đa 12 tháng kể từ ngày hoàn tất xử lý hoặc theo yêu cầu xóa dữ liệu của khách hàng.',
  },
  successCopy: {
    title: 'Đặt trước thành công!',
    message:
      'Cảm ơn quý khách đã đặt trước Gà Thiên Thảo. Đội ngũ ADIGO sẽ liên hệ để xác nhận thông tin và thời gian nhận hàng.',
    ctaLabel: 'Tiếp tục khám phá ADIGO',
  },
  apiEndpoint: '/api/preorders',
};

export function isCampaignActive(config: CampaignConfig): boolean {
  if (!config.enabled) return false;
  const now = Date.now();
  if (config.startDate) {
    const startMs = Date.parse(config.startDate);
    if (!Number.isNaN(startMs) && now < startMs) return false;
  }
  if (config.endDate) {
    const endMs = Date.parse(config.endDate);
    if (!Number.isNaN(endMs) && now > endMs) return false;
  }
  return true;
}
