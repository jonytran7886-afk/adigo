import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, Leaf } from 'lucide-react';
import {
  CAMPAIGN_CONFIG,
  CampaignDeliveryOption,
  isCampaignActive,
} from '../../config/campaignConfig';
import { ProductEntryPoint } from '../../config/productDiscoveryConfig';
import { trackPreorderModalOpen } from '../../utils/productConversionTracking';
import { ResponsiveImage } from '../ResponsiveImage';
import { SeoHead } from '../seo/SeoHead';
import { ProductPreview } from './modal/ProductPreview';
import { PreorderFormPanel } from './PreorderFormPanel';

interface StandalonePreorderPageProps {
  onNavigateHome: () => void;
}

function parsePreorderQuery(): {
  entryPoint: ProductEntryPoint;
  initialQuantity?: number;
  initialDeliveryMethod?: CampaignDeliveryOption['value'];
} {
  if (typeof window === 'undefined') {
    return { entryPoint: 'direct_preorder_page' };
  }

  const params = new URLSearchParams(window.location.search);
  const rawEntry = (params.get('entry') || '').trim().toLowerCase();
  const utmSource = (params.get('utm_source') || '').trim().toLowerCase();

  const entryPoint: ProductEntryPoint =
    rawEntry === 'qr_scan' || utmSource === 'qr'
      ? 'qr_scan'
      : 'direct_preorder_page';

  const rawQty = Number(params.get('qty'));
  const initialQuantity =
    Number.isInteger(rawQty) && rawQty >= 1 ? rawQty : undefined;

  const rawDelivery = (params.get('delivery') || '').trim().toLowerCase();
  const matchedDelivery = CAMPAIGN_CONFIG.deliveryOptions.find(
    (opt) => opt.id === rawDelivery || opt.value.toLowerCase() === rawDelivery
  )?.value;

  return {
    entryPoint,
    initialQuantity,
    initialDeliveryMethod: matchedDelivery,
  };
}

export const StandalonePreorderPage: React.FC<StandalonePreorderPageProps> = ({
  onNavigateHome,
}) => {
  const isActive = isCampaignActive(CAMPAIGN_CONFIG);
  const queryInit = useMemo(() => parsePreorderQuery(), []);
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!isActive || trackedRef.current) return;
    trackedRef.current = true;
    trackPreorderModalOpen({
      entryPoint: queryInit.entryPoint,
      campaignId: CAMPAIGN_CONFIG.campaignId,
      productId: CAMPAIGN_CONFIG.product.id,
    });
  }, [isActive, queryInit.entryPoint]);

  const { brandLogos, modalPreviewContent, modalAssets } = CAMPAIGN_CONFIG;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[linear-gradient(155deg,#EDF6FF_0%,#E3F2FD_48%,#E5F7EC_100%)] text-[#112D52]">
      <SeoHead
        title="Đặt trước Gà Thiên Thảo – Organic Việt Nam | ADIGO"
        description="Đặt trước Gà Thiên Thảo (giống Gà Kiến) nuôi dưỡng theo mô hình thảo dược từ Organic Việt Nam trên nền tảng ADIGO. Đa dạng quy cách: nguyên con, 1/2 con và gà sống."
        pathname="/dat-mua"
      />

      {/* Compact Mobile-First Header (non-sticky on mobile so keyboard & sticky bottom CTA stay uncluttered) */}
      <header className="w-full border-b border-white/75 bg-white/75 backdrop-blur-md">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ResponsiveImage
              src={brandLogos.organicVietnam}
              alt="Organic Việt Nam"
              width={175}
              height={65}
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-6 sm:h-7 w-auto object-contain shrink-0"
            />
            <span aria-hidden="true" className="w-px h-5 bg-[#D4E3F1] shrink-0" />
            <ResponsiveImage
              src={brandLogos.adigo}
              alt="ADIGO"
              width={2400}
              height={499}
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-4 sm:h-5 w-auto object-contain shrink-0"
            />
          </div>

          <button
            type="button"
            onClick={onNavigateHome}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#142F63] hover:bg-[#EAF5FF] active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#345EAA]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Trang chủ</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto sm:px-6 sm:py-6 lg:py-10 flex flex-col">
        {!isActive ? (
          <div className="my-auto mx-4 sm:mx-auto max-w-md rounded-3xl bg-white/90 border border-white p-6 sm:p-8 text-center shadow-[0_18px_40px_rgba(20,47,99,0.08)]">
            <h1 className="font-display font-extrabold text-xl text-[#112D52]">
              Đợt đặt trước hiện đang tạm đóng
            </h1>
            <p className="mt-2.5 text-sm text-[#52677D] leading-relaxed">
              Cảm ơn bạn đã quan tâm đến sản phẩm từ Organic Việt Nam trên ADIGO.
              Bạn có thể quay lại trang chủ để khám phá thêm thông tin nền tảng.
            </p>
            <button
              type="button"
              onClick={onNavigateHome}
              className="mt-6 min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full adigo-brand-gradient text-white font-display font-bold text-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Khám phá ADIGO</span>
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 sm:rounded-[28px] lg:rounded-[32px] sm:overflow-hidden sm:border-2 sm:border-white/90 sm:shadow-[0_24px_64px_-16px_rgba(20,47,99,0.14)] bg-gradient-to-br from-[#FFFFFF] via-[#F7FBFF] to-[#EEF7FF]">
            {/* Mobile Compact Green Product Strip (keeps form immediately visible above the fold) */}
            <div
              className="lg:hidden relative px-4 py-4 sm:px-6 sm:py-5 text-white overflow-hidden"
              style={{
                background:
                  'radial-gradient(ellipse at 18% 18%, rgba(164, 206, 70, 0.28) 0%, transparent 50%), linear-gradient(145deg, #064E3B 0%, #0E6E46 52%, #138249 100%)',
              }}
            >
              <div className="relative z-10 flex items-center justify-between gap-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold tracking-tight text-[#D9F99D]">
                    {modalPreviewContent.eyebrow}
                  </p>
                  <p className="mt-0.5 font-display font-extrabold text-[24px] sm:text-[28px] leading-tight tracking-[-0.02em] text-white">
                    {modalPreviewContent.headline}
                  </p>
                  <p className="mt-0.5 text-xs text-[#D1FAE5]">
                    {modalPreviewContent.breedLabel}:{' '}
                    <strong className="text-white">{modalPreviewContent.breedValue}</strong>
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#ECFDF5] leading-snug">
                    <Leaf
                      className="w-3.5 h-3.5 text-[#BEF264] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{modalPreviewContent.subheadline}</span>
                  </p>
                </div>

                <div className="w-[104px] h-[76px] sm:w-[132px] sm:h-[90px] rounded-2xl overflow-hidden border-2 border-white/80 shadow-md bg-[#F7EFE4] shrink-0">
                  <ResponsiveImage
                    src={modalAssets.roosterPhoto}
                    alt="Gà Kiến tại vùng nuôi Organic Việt Nam"
                    width={320}
                    height={210}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Desktop Full Left Preview Column (5 / 12 cols) */}
            <div className="hidden lg:block lg:col-span-5">
              <ProductPreview config={CAMPAIGN_CONFIG} />
            </div>

            {/* Right / Main Form Column (7 / 12 cols on desktop, full width natural scroll on mobile) */}
            <div className="lg:col-span-7 flex-1 flex flex-col">
              <PreorderFormPanel
                config={CAMPAIGN_CONFIG}
                entryPoint={queryInit.entryPoint}
                initialQuantity={queryInit.initialQuantity}
                initialDeliveryMethod={queryInit.initialDeliveryMethod}
                variant="page"
                headingId="standalone-preorder-title"
                onCompleteAction={onNavigateHome}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
