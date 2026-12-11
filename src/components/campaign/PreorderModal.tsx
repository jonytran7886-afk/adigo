import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CampaignConfig } from '../../config/campaignConfig';
import { ProductEntryPoint } from '../../config/productDiscoveryConfig';
import { ProductPreview } from './modal/ProductPreview';
import { PreorderFormPanel } from './PreorderFormPanel';

interface PreorderModalProps {
  isOpen: boolean;
  entryPoint: ProductEntryPoint;
  config: CampaignConfig;
  restoreFocusRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onSuccessSubmitted?: () => void;
}

export const PreorderModal: React.FC<PreorderModalProps> = ({
  isOpen,
  entryPoint,
  config,
  restoreFocusRef,
  onClose,
  onSuccessSubmitted,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  // Reset form state on open; restore trigger focus on close
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      setResetSignal((prev) => prev + 1);

      const timer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }

    if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      restoreFocusRef.current?.focus();
    }
  }, [isOpen, restoreFocusRef]);

  // Body scroll lock, Escape close, and accessible focus trap
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!isSubmitting) {
          onClose();
        }
        return;
      }

      if (e.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-6 bg-[#06182C]/70 backdrop-blur-md"
      role="presentation"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="preorder-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[94dvh] max-w-none sm:max-w-[740px] lg:max-w-[1200px] rounded-none sm:rounded-[30px] overflow-hidden bg-[#F4F9FF] shadow-[0_32px_90px_rgba(6,24,44,0.45)] border-0 sm:border-2 sm:border-white/85 flex flex-col lg:grid lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)]"
      >
        {/* Top-Right Close Button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={() => {
            if (!isSubmitting) onClose();
          }}
          aria-label="Đóng cửa sổ đặt trước"
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#142F63] border border-[#D4E3F1] shadow-[0_6px_18px_rgba(20,47,99,0.14)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#345EAA]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Left 42% (5 / 12 cols on desktop) — Product Preview; Compact top on mobile */}
        <div className="lg:col-span-5 lg:min-h-0 shrink-0 max-h-[34dvh] sm:max-h-[38dvh] lg:max-h-none overflow-y-auto no-scrollbar">
          <ProductPreview config={config} />
        </div>

        {/* Right 58% (7 / 12 cols on desktop) — Form / Success Screen */}
        <div className="lg:col-span-7 lg:min-h-0 flex-1 min-h-0 flex flex-col bg-gradient-to-br from-[#FFFFFF] via-[#F7FBFF] to-[#EEF7FF] overflow-y-auto">
          <PreorderFormPanel
            config={config}
            entryPoint={entryPoint}
            resetSignal={resetSignal}
            variant="modal"
            headingId="preorder-modal-title"
            onCompleteAction={onClose}
            onSuccessSubmitted={onSuccessSubmitted}
            onSubmittingChange={setIsSubmitting}
          />
        </div>
      </div>
    </div>
  );
};
