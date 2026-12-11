import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, Check, Copy, Download, ExternalLink, QrCode } from 'lucide-react';
import {
  QR_CHANNELS,
  QR_PRODUCTION_ORIGIN,
  buildQrShortUrl,
} from '../../config/qrConfig';
import { CAMPAIGN_CONFIG } from '../../config/campaignConfig';
import { ResponsiveImage } from '../ResponsiveImage';
import { SeoHead } from '../seo/SeoHead';

interface QrKitPageProps {
  onNavigateHome: () => void;
  onOpenOrderPage: (path: string) => void;
}

export const QrKitPage: React.FC<QrKitPageProps> = ({
  onNavigateHome,
  onOpenOrderPage,
}) => {
  const [selectedId, setSelectedId] = useState<string>(QR_CHANNELS[0].id);
  const [useCurrentHost, setUseCurrentHost] = useState<boolean>(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvgString, setQrSvgString] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const selectedChannel = useMemo(
    () => QR_CHANNELS.find((c) => c.id === selectedId) || QR_CHANNELS[0],
    [selectedId]
  );

  const activeOrigin = useMemo(() => {
    if (useCurrentHost && typeof window !== 'undefined') {
      return window.location.origin;
    }
    return QR_PRODUCTION_ORIGIN;
  }, [useCurrentHost]);

  const targetUrl = useMemo(
    () => buildQrShortUrl(activeOrigin, selectedChannel.slug),
    [activeOrigin, selectedChannel.slug]
  );

  useEffect(() => {
    let cancelled = false;

    async function renderQr() {
      try {
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(targetUrl, {
            errorCorrectionLevel: 'H',
            margin: 2,
            width: 1024,
            color: {
              dark: '#112D52',
              light: '#FFFFFF',
            },
          }),
          QRCode.toString(targetUrl, {
            type: 'svg',
            errorCorrectionLevel: 'H',
            margin: 2,
            color: {
              dark: '#112D52',
              light: '#FFFFFF',
            },
          }),
        ]);
        if (!cancelled) {
          setQrDataUrl(dataUrl);
          setQrSvgString(svg);
        }
      } catch {
        if (!cancelled) {
          setQrDataUrl('');
          setQrSvgString('');
        }
      }
    }

    renderQr();
    return () => {
      cancelled = true;
    };
  }, [targetUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial in restricted iframes
    }
  };

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `adigo-qr-${selectedChannel.slug || 'dat-mua'}.png`;
    link.click();
  };

  const handleDownloadSvg = () => {
    if (!qrSvgString) return;
    const blob = new Blob([qrSvgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `adigo-qr-${selectedChannel.slug || 'dat-mua'}.svg`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="min-h-[100dvh] bg-[linear-gradient(155deg,#EDF6FF_0%,#E3F2FD_48%,#E5F7EC_100%)] text-[#112D52]">
      <SeoHead
        title="Bộ mã QR đặt hàng ADIGO"
        description="Tải mã QR động chất lượng cao mở trực tiếp form đặt mua gà thịt Organic Việt Nam trên điện thoại."
        pathname="/qr-in-an"
        noindex
      />

      <header className="w-full border-b border-white/75 bg-white/75 backdrop-blur-md">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ResponsiveImage
              src={CAMPAIGN_CONFIG.brandLogos.adigo}
              alt="ADIGO"
              width={2400}
              height={499}
              className="h-5 w-auto object-contain"
            />
            <span aria-hidden="true" className="text-[#94A9BF]">/</span>
            <span className="font-display font-bold text-sm text-[#142F63]">
              Mã QR Đặt Mua
            </span>
          </div>

          <button
            type="button"
            onClick={onNavigateHome}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold text-[#142F63] hover:bg-[#EAF5FF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Trang chủ</span>
          </button>
        </div>
      </header>

      <main className="max-w-[1120px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Channel Selector & Controls */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#112D52] tracking-tight text-balance">
                Mã QR mở nhanh form đặt mua trên điện thoại
              </h1>
              <p className="mt-2 text-sm sm:text-[15px] text-[#52677D] leading-relaxed">
                Chọn điểm đặt mã QR để tự động ghi nhận nguồn đơn vào Google Sheets.
                Mọi mã QR đều trỏ qua đường dẫn ngắn động nên có thể đổi đích sau này mà không cần in lại.
              </p>
            </div>

            {/* Channel selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {QR_CHANNELS.map((channel) => {
                const active = channel.id === selectedChannel.id;
                return (
                  <button
                    key={channel.id}
                    type="button"
                    onClick={() => setSelectedId(channel.id)}
                    className={`min-h-[84px] text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-white border-[#398441] shadow-[0_12px_28px_rgba(57,132,65,0.12)]'
                        : 'bg-white/75 border-white/90 hover:bg-white'
                    }`}
                  >
                    <p className="font-display font-bold text-sm text-[#112D52]">
                      {channel.label}
                    </p>
                    <p className="mt-1 text-xs text-[#52677D] leading-relaxed">
                      {channel.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Environment toggle for live testing */}
            <div className="rounded-2xl bg-white/85 border border-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#142F63]">
                  Tên miền gắn trong mã QR
                </span>
                <div className="inline-flex rounded-xl bg-[#EAF3FB] p-1">
                  <button
                    type="button"
                    onClick={() => setUseCurrentHost(false)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      !useCurrentHost
                        ? 'bg-white text-[#142F63] shadow-xs'
                        : 'text-[#52677D]'
                    }`}
                  >
                    Chính thức (In ấn)
                  </button>
                  <button
                    type="button"
                    onClick={() => setUseCurrentHost(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      useCurrentHost
                        ? 'bg-white text-[#142F63] shadow-xs'
                        : 'text-[#52677D]'
                    }`}
                  >
                    Link xem trước (Quét thử)
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-[#F4F9FF] border border-[#DCEAF6] px-3 py-2.5">
                <code className="flex-1 text-xs sm:text-[13px] font-mono text-[#142F63] truncate">
                  {targetUrl}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-white border border-[#D4E3F1] text-xs font-semibold text-[#142F63] hover:bg-[#EAF5FF] cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2F8E3B]" />
                      <span>Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onOpenOrderPage(
                      selectedChannel.slug
                        ? `/qr/${selectedChannel.slug}`
                        : '/qr'
                    )
                  }
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#142F63] text-white text-xs sm:text-sm font-semibold hover:bg-[#1F4588] transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>Mở thử trang đặt mua</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Printable QR Card */}
          <div className="lg:col-span-5">
            <div className="rounded-[28px] bg-white border-2 border-white shadow-[0_24px_56px_rgba(20,47,99,0.12)] p-6 flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-2.5 mb-4">
                <ResponsiveImage
                  src={CAMPAIGN_CONFIG.brandLogos.organicVietnam}
                  alt="Organic Việt Nam"
                  width={175}
                  height={65}
                  className="h-7 w-auto object-contain"
                />
                <span aria-hidden="true" className="w-px h-5 bg-[#D6E3EE]" />
                <ResponsiveImage
                  src={CAMPAIGN_CONFIG.brandLogos.adigo}
                  alt="ADIGO"
                  width={2400}
                  height={499}
                  className="h-5 w-auto object-contain"
                />
              </div>

              <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-2xl border border-[#DCEAF6] bg-white p-3 flex items-center justify-center">
                {qrDataUrl ? (
                  <>
                    <img
                      src={qrDataUrl}
                      alt={`Mã QR đặt mua - ${selectedChannel.label}`}
                      width={288}
                      height={288}
                      className="w-full h-full object-contain"
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-xl bg-white p-1.5 shadow-sm border border-[#E2ECF4] flex items-center justify-center">
                        <img
                          src={CAMPAIGN_CONFIG.brandLogos.adigoIcon}
                          alt=""
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <QrCode className="w-16 h-16 text-[#94A9BF]" aria-hidden="true" />
                )}
              </div>

              <p className="mt-4 font-display font-extrabold text-lg text-[#112D52]">
                Quét mã để đặt gà hôm nay
              </p>
              <p className="mt-1 text-xs text-[#52677D]">
                {selectedChannel.label} · Mức sửa lỗi H (30%)
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5 w-full">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  disabled={!qrSvgString}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full adigo-brand-gradient text-white font-display font-bold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Tải SVG (In ấn)</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={!qrDataUrl}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#EAF5FF] text-[#142F63] font-display font-bold text-xs sm:text-sm hover:bg-[#DCEEFF] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Tải PNG (HD)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
