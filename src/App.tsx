import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { HeroSection } from './components/hero/HeroSection';
import { ExploreSection } from './components/explore/ExploreSection';
import { ProductDiscoveryModule } from './components/product-discovery/ProductDiscoveryModule';
import { AdigoAppSection } from './components/app-section/AdigoAppSection';
import { MarketplaceSection } from './components/marketplace/MarketplaceSection';
import { AdigoMartSection } from './components/mart/AdigoMartSection';
import { TraceabilitySection } from './components/traceability/TraceabilitySection';
import { TechnologySection } from './components/technology/TechnologySection';
import { PartnershipSection } from './components/partnership/PartnershipSection';
import type { HeroModalMode } from './components/hero/HeroPreviewModal';
import { SeoHead } from './components/seo/SeoHead';
import { ConsentBanner } from './components/seo/ConsentBanner';
import { HERO_CONFIG } from './config/heroConfig';
import { resolveQrRedirectPath } from './config/qrConfig';
import { trackEvent } from './utils/analytics';

const HeroPreviewModal = lazy(() =>
  import('./components/hero/HeroPreviewModal').then(module => ({
    default: module.HeroPreviewModal,
  }))
);

const StandalonePreorderPage = lazy(() =>
  import('./components/campaign/StandalonePreorderPage').then(module => ({
    default: module.StandalonePreorderPage,
  }))
);

const QrKitPage = lazy(() =>
  import('./components/campaign/QrKitPage').then(module => ({
    default: module.QrKitPage,
  }))
);

type AppRoute = 'home' | 'preorder' | 'qr-kit';

function normalizeCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home';

  const { pathname, search } = window.location;
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  // Client-side resilient fallback if /qr or /qr/* reached SPA directly
  const qrRedirect = resolveQrRedirectPath(cleanPath, search);
  if (qrRedirect) {
    window.history.replaceState({}, '', qrRedirect);
    return 'preorder';
  }

  if (cleanPath === '/dat-mua' || cleanPath === '/preorder') {
    return 'preorder';
  }

  if (cleanPath === '/qr-in-an') {
    return 'qr-kit';
  }

  const params = new URLSearchParams(search);
  if (params.get('preorder') === '1') {
    const nextParams = new URLSearchParams(search);
    nextParams.delete('preorder');
    const qs = nextParams.toString();
    window.history.replaceState({}, '', qs ? `/dat-mua?${qs}` : '/dat-mua');
    return 'preorder';
  }

  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => normalizeCurrentRoute());
  const [activeNav, setActiveNav] = useState<string>('explore');
  const [modalMode, setModalMode] = useState<HeroModalMode>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | undefined>(undefined);
  const [consentOpen, setConsentOpen] = useState(false);
  const [isConsentVisible, setIsConsentVisible] = useState(false);

  const trackedMilestonesRef = useRef<Set<number>>(new Set());
  const trackedAppViewRef = useRef(false);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizeCurrentRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToPath = useCallback((path: string) => {
    if (typeof window === 'undefined') return;
    const url = new URL(path, window.location.origin);
    const qrRedirect = resolveQrRedirectPath(url.pathname, url.search);
    const finalPath = qrRedirect || `${url.pathname}${url.search}`;
    window.history.pushState({}, '', finalPath);
    setRoute(normalizeCurrentRoute());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (route !== 'home') return;
    const milestones = [25, 50, 75, 90];
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const pct = Math.round((window.scrollY / scrollable) * 100);
      for (const m of milestones) {
        if (pct >= m && !trackedMilestonesRef.current.has(m)) {
          trackedMilestonesRef.current.add(m);
          trackEvent('scroll_depth', { percent_scrolled: m });
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  useEffect(() => {
    if (route !== 'home') return;
    const appEl = document.getElementById('app');
    if (!appEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !trackedAppViewRef.current) {
            trackedAppViewRef.current = true;
            trackEvent('app_section_view', { section_id: 'app' });
            observer.disconnect();
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(appEl);
    return () => observer.disconnect();
  }, [route]);

  const scrollToSection = (sectionId: string) => {
    setActiveNav(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectNav = (id: string) => {
    setActiveNav(id);
    if (id === 'doi-tac') {
      scrollToSection('partnership');
      return;
    }

    if (
      id === 'explore' ||
      id === 'app' ||
      id === 'marketplace' ||
      id === 'mart' ||
      id === 'traceability' ||
      id === 'technology' ||
      id === 'partnership'
    ) {
      scrollToSection(id);
      return;
    }

    const navMatch = HERO_CONFIG.navItems.find((n) => n.id === id);
    if (navMatch) {
      setSelectedTopic(navMatch.label);
      setModalMode('register');
    }
  };

  const handleExploreCta = () => {
    trackEvent('explore_adigo_click', {
      cta_location: 'hero_secondary',
      target_section: 'explore',
    });
    scrollToSection('explore');
  };

  const handleOpenPartnerRegistration = () => {
    trackEvent('partner_cta_click', {
      cta_location: 'final_cta_banner',
      topic: 'Hợp tác cùng ADIGO',
    });
    setSelectedTopic('Hợp tác cùng ADIGO');
    setModalMode('register');
  };

  if (route === 'preorder') {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense
          fallback={
            <div className="min-h-[100dvh] bg-[#EDF6FF] flex items-center justify-center text-sm font-semibold text-[#142F63]">
              Đang tải biểu mẫu đặt trước...
            </div>
          }
        >
          <StandalonePreorderPage onNavigateHome={() => navigateToPath('/')} />
        </Suspense>
      </MotionConfig>
    );
  }

  if (route === 'qr-kit') {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense
          fallback={
            <div className="min-h-[100dvh] bg-[#EDF6FF] flex items-center justify-center text-sm font-semibold text-[#142F63]">
              Đang tải bộ mã QR...
            </div>
          }
        >
          <QrKitPage
            onNavigateHome={() => navigateToPath('/')}
            onOpenOrderPage={(path) => navigateToPath(path)}
          />
        </Suspense>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <SeoHead pathname="/" />
      <div className="min-h-screen bg-[#EAF5FF] text-[#112D52]">
        <ProductDiscoveryModule isConsentVisible={isConsentVisible}>
          <main>
            <HeroSection
              activeNav={activeNav}
              onSelectNav={handleSelectNav}
              onExploreCta={handleExploreCta}
            />

            <ExploreSection />

            <AdigoAppSection />

            <MarketplaceSection />

            <AdigoMartSection />

            <TraceabilitySection />

            <TechnologySection />

            <PartnershipSection
              onPartnerCta={handleOpenPartnerRegistration}
              onExploreApp={() => scrollToSection('app')}
              onOpenConsentSettings={() => setConsentOpen(true)}
              onNavigate={navigateToPath}
            />
          </main>
        </ProductDiscoveryModule>

        {modalMode !== null && (
          <Suspense fallback={null}>
            <HeroPreviewModal
              mode={modalMode}
              selectedTopic={selectedTopic}
              onSwitchMode={(next) => setModalMode(next)}
              onClose={() => setModalMode(null)}
            />
          </Suspense>
        )}

        <ConsentBanner
          forceOpen={consentOpen}
          onCloseForceOpen={() => setConsentOpen(false)}
          onVisibilityChange={setIsConsentVisible}
        />
      </div>
    </MotionConfig>
  );
}
