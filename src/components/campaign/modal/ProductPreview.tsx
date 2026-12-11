import React from 'react';
import { Award, Layers, Leaf, ShieldCheck, Utensils } from 'lucide-react';
import { CampaignConfig, CampaignHighlightIcon } from '../../../config/campaignConfig';
import { ResponsiveImage } from '../../ResponsiveImage';

interface ProductPreviewProps {
  config: CampaignConfig;
}

function renderValueIcon(iconName: CampaignHighlightIcon) {
  switch (iconName) {
    case 'award':
      return <Award className="w-3.5 h-3.5 text-[#BEF264] shrink-0" aria-hidden="true" />;
    case 'leaf':
      return <Leaf className="w-3.5 h-3.5 text-[#BEF264] shrink-0" aria-hidden="true" />;
    case 'layers':
      return <Layers className="w-3.5 h-3.5 text-[#BEF264] shrink-0" aria-hidden="true" />;
    case 'shield':
      return (
        <ShieldCheck className="w-3.5 h-3.5 text-[#BEF264] shrink-0" aria-hidden="true" />
      );
    case 'utensils':
      return <Utensils className="w-3.5 h-3.5 text-[#BEF264] shrink-0" aria-hidden="true" />;
  }
}

export const ProductPreview: React.FC<ProductPreviewProps> = ({ config }) => {
  const { brandLogos, modalPreviewContent, modalAssets } = config;

  return (
    <div
      className="relative flex flex-col justify-between gap-3 p-4 sm:p-5 lg:p-6 text-white overflow-hidden lg:h-full"
      style={{
        background:
          'radial-gradient(ellipse at 20% 18%, rgba(164, 206, 70, 0.26) 0%, transparent 48%), radial-gradient(ellipse at 85% 78%, rgba(22, 163, 74, 0.30) 0%, transparent 50%), linear-gradient(155deg, #064E3B 0%, #0E6E46 46%, #138249 78%, #075943 100%)',
      }}
    >
      {/* Subtle glossy light streaks matching green glassmorphism aesthetic */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-12 w-72 h-44 rotate-[26deg] bg-gradient-to-r from-white/16 via-[#A7F3D0]/20 to-transparent blur-xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 -left-14 w-64 h-36 -rotate-12 bg-gradient-to-r from-[#D9F99D]/18 to-transparent blur-xl"
      />

      {/* Top Header: Dual Official Logos + Commercial Name + Breed + Positioning */}
      <div className="relative z-10 flex flex-col items-start gap-2">
        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-white shadow-[0_8px_20px_rgba(6,55,39,0.28)]">
          <ResponsiveImage
            src={brandLogos.organicVietnam}
            alt="Organic Việt Nam"
            width={175}
            height={65}
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-5.5 sm:h-6 w-auto object-contain"
          />
          <span aria-hidden="true" className="w-px h-4.5 bg-[#D6E3EE]" />
          <ResponsiveImage
            src={brandLogos.adigo}
            alt="ADIGO"
            width={2400}
            height={499}
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-4 sm:h-4.5 w-auto object-contain"
          />
        </div>

        <p className="text-[11.5px] sm:text-xs font-semibold tracking-[0.02em] text-[#D9F99D]">
          {modalPreviewContent.eyebrow}
        </p>

        {/* Commercial Product Name (dominant) + Breed Subtitle */}
        <div className="w-full">
          <p className="font-display font-extrabold text-white text-[26px] sm:text-[32px] lg:text-[36px] leading-[1.06] tracking-[-0.02em] drop-shadow-xs text-balance">
            {modalPreviewContent.headline}
          </p>
          <div
            aria-hidden="true"
            className="mt-1.5 h-[3px] w-24 rounded-full bg-gradient-to-r from-[#BEF264] via-[#4ADE80] to-transparent"
          />
          <p className="mt-1.5 text-xs sm:text-[13px] text-[#D1FAE5]">
            <span>{modalPreviewContent.breedLabel}: </span>
            <strong className="font-bold text-white">{modalPreviewContent.breedValue}</strong>
          </p>
        </div>

        <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/14 backdrop-blur-md border border-white/28 text-xs font-semibold text-white">
          <Leaf className="w-3.5 h-3.5 text-[#BEF264] shrink-0" aria-hidden="true" />
          <span>{modalPreviewContent.subheadline}</span>
        </p>

        <p className="text-xs font-medium text-[#ECFDF5]/90">
          {modalPreviewContent.tagline}
        </p>
      </div>

      {/* Middle Visuals: Unified Glass Showcase (Farm Panorama + Gà Kiến trống + Gà Kiến mái) */}
      <div className="relative z-10">
        <div className="rounded-[18px] overflow-hidden border border-white/30 bg-white/10 backdrop-blur-md shadow-[0_14px_30px_rgba(4,47,36,0.32)]">
          {/* Farm Panorama */}
          <div className="relative h-24 sm:h-28 lg:h-[132px] overflow-hidden bg-[#0A4D35]">
            <ResponsiveImage
              src={modalAssets.farmLandscape}
              alt="Vùng nuôi Organic Việt Nam"
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#052E1E]/80 via-[#052E1E]/15 to-transparent"
            />
            <span className="absolute bottom-2 left-3 text-[11px] font-semibold text-white drop-shadow-xs">
              {modalAssets.farmCaption}
            </span>
          </div>

          {/* Side-by-Side Rooster & Hen Portraits */}
          <div className="grid grid-cols-2 gap-2 p-2 bg-white/8">
            <div className="relative rounded-xl overflow-hidden border border-white/45 bg-[#123D2B] aspect-[4/3]">
              <ResponsiveImage
                src={modalAssets.roosterPhoto}
                alt="Gà Kiến trống tại vùng nuôi Organic Việt Nam"
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#042418]/85 via-[#042418]/35 to-transparent"
              />
              <span className="absolute bottom-1.5 left-2.5 text-[11px] font-semibold text-white">
                {modalAssets.roosterCaption}
              </span>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-white/45 bg-[#123D2B] aspect-[4/3]">
              <ResponsiveImage
                src={modalAssets.henPhoto}
                alt="Gà Kiến mái tại vùng nuôi Organic Việt Nam"
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#042418]/85 via-[#042418]/35 to-transparent"
              />
              <span className="absolute bottom-1.5 left-2.5 text-[11px] font-semibold text-white">
                {modalAssets.henCaption}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: 3 Key Messages Strip */}
      <div className="relative z-10 rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-center lg:justify-between gap-x-2 gap-y-1.5 text-[11.5px] sm:text-xs font-semibold text-white/95">
          {modalPreviewContent.highlights.map((item, idx) => (
            <React.Fragment key={item.id}>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                {renderValueIcon(item.iconName)}
                <span>{item.label}</span>
              </span>
              {idx < modalPreviewContent.highlights.length - 1 && (
                <span aria-hidden="true" className="text-white/45 hidden xl:inline">
                  ·
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
