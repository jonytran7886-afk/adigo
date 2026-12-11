import React, { useEffect, useState } from 'react';
import { ArrowRight, Download, Smartphone } from 'lucide-react';
import { CAMPAIGN_CONFIG } from '../../config/campaignConfig';
import { QR_PRODUCTION_ORIGIN, buildQrShortUrl } from '../../config/qrConfig';
import { trackEvent } from '../../utils/analytics';

interface FooterQrBlockProps {
  onNavigate?: (path: string) => void;
}

const FALLBACK_QR_SRC = '/qr/adigo-qr-dat-mua.svg';

export const FooterQrBlock: React.FC<FooterQrBlockProps> = ({ onNavigate }) => {
  const [qrSrc, setQrSrc] = useState<string>(FALLBACK_QR_SRC);

  useEffect(() => {
    let cancelled = false;

    async function generateFooterQr() {
      try {
        const origin =
          typeof window !== 'undefined' && window.location.origin
            ? window.location.origin
            : QR_PRODUCTION_ORIGIN;
        const targetUrl = buildQrShortUrl(origin, 'footer');
        const QRCode = (await import('qrcode')).default;
        const dataUrl = await QRCode.toDataURL(targetUrl, {
          errorCorrectionLevel: 'H',
          margin: 2,
          width: 360,
          color: {
            dark: '#112D52',
            light: '#FFFFFF',
          },
        });
        if (!cancelled) {
          setQrSrc(dataUrl);
        }
      } catch {
        // Keep static SVG fallback if dynamic generation fails
      }
    }

    generateFooterQr();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenOrder = (event: React.MouseEvent<HTMLAnchorElement>) => {
    trackEvent('footer_qr_direct_open', {
      cta_location: 'footer_qr_card',
      target: '/qr/footer',
    });
    if (onNavigate) {
      event.preventDefault();
      onNavigate('/qr/footer');
    }
  };

  const handleOpenQrKit = (event: React.MouseEvent<HTMLAnchorElement>) => {
    trackEvent('footer_qr_kit_click', {
      cta_location: 'footer_qr_card',
      target: '/qr-in-an',
    });
    if (onNavigate) {
      event.preventDefault();
      onNavigate('/qr-in-an');
    }
  };

  return (
    <div className="w-full sm:w-auto flex items-center gap-4 rounded-2xl bg-white/12 backdrop-blur-md border border-white/24 px-4 py-3.5 shadow-[0_14px_34px_rgba(8,22,50,0.22)]">
      {/* Crisp high-contrast QR container with white quiet zone for instant mobile scanning */}
      <a
        href="/qr/footer"
        onClick={handleOpenOrder}
        aria-label="Quét mã QR hoặc nhấn để mở biểu mẫu đặt mua gà trên điện thoại"
        className="group relative shrink-0 w-[96px] h-[96px] sm:w-[104px] sm:h-[104px] rounded-xl bg-white p-1.5 shadow-[0_8px_20px_rgba(8,22,50,0.28)] ring-1 ring-white/80 transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white flex items-center justify-center"
      >
        <img
          src={qrSrc}
          alt="Mã QR đặt mua gà thịt Organic Việt Nam trên ADIGO"
          width={104}
          height={104}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain rounded-[6px]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="w-6 h-6 rounded-md bg-white p-0.5 shadow-xs border border-[#E2ECF4] flex items-center justify-center">
            <img
              src={CAMPAIGN_CONFIG.brandLogos.adigoIcon}
              alt=""
              width={20}
              height={20}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain"
            />
          </span>
        </span>
      </a>

      {/* Scan instruction & direct mobile actions */}
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-1.5 text-[#D9F99D]">
          <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-bold tracking-[0.04em] uppercase">
            Quét bằng điện thoại
          </span>
        </div>

        <p className="mt-1 font-display font-bold text-[15px] sm:text-[16px] text-white leading-snug">
          Đặt gà nhanh qua mã QR
        </p>

        <p className="mt-0.5 text-[12px] text-white/82 leading-relaxed max-w-[235px]">
          Mở camera hoặc Zalo quét mã để điền thông tin đặt mua ngay.
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href="/qr/footer"
            onClick={handleOpenOrder}
            className="min-h-[32px] inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#D9F99D] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
          >
            <span>Mở form ngay</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>

          <a
            href="/qr-in-an"
            onClick={handleOpenQrKit}
            className="min-h-[32px] inline-flex items-center gap-1 text-[12px] font-medium text-white/80 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Tải mã in ấn</span>
          </a>
        </div>
      </div>
    </div>
  );
};
