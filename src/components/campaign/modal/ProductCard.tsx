import React from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import {
  CampaignProductVariant,
  PreorderVariantId,
} from '../../../config/campaignConfig';
import { PreorderVariantQuantities } from '../../../services/preorderService';
import { ResponsiveImage } from '../../ResponsiveImage';

interface ProductCardProps {
  variants: CampaignProductVariant[];
  quantities: PreorderVariantQuantities;
  totalQuantity: number;
  maxTotalQuantity: number;
  disabled?: boolean;
  error?: string;
  onQuantityChange: (variantId: PreorderVariantId, nextQuantity: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  variants,
  quantities,
  totalQuantity,
  maxTotalQuantity,
  disabled = false,
  error,
  onQuantityChange,
}) => {
  const canIncrementAny = totalQuantity < maxTotalQuantity;

  return (
    <div>
      <div
        role="group"
        aria-label="Lựa chọn quy cách Gà Thiên Thảo"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
      >
        {variants.map((variant) => {
          const qty = quantities[variant.id] || 0;
          const isSelected = qty > 0;

          const handleToggle = () => {
            if (disabled) return;
            if (isSelected) {
              onQuantityChange(variant.id, 0);
            } else if (canIncrementAny) {
              onQuantityChange(variant.id, 1);
            }
          };

          const handleDecrease = (e: React.MouseEvent) => {
            e.stopPropagation();
            if (disabled || qty <= 0) return;
            onQuantityChange(variant.id, qty - 1);
          };

          const handleIncrease = (e: React.MouseEvent) => {
            e.stopPropagation();
            if (disabled || !canIncrementAny) return;
            onQuantityChange(variant.id, qty + 1);
          };

          return (
            <div
              key={variant.id}
              onClick={() => {
                if (!isSelected) handleToggle();
              }}
              className={`group relative rounded-2xl border transition-all duration-150 flex flex-row sm:flex-col overflow-hidden ${
                isSelected
                  ? 'border-[#2F8E3B] bg-gradient-to-b from-[#F2FCF5] via-[#FFFFFF] to-[#F7FEF9] shadow-[0_8px_22px_rgba(47,142,59,0.12)] ring-1 ring-[#2F8E3B]/25'
                  : 'border-[#DCE7F2] bg-white/85 hover:border-[#9EC2DF] hover:bg-white cursor-pointer'
              } ${disabled ? 'opacity-70 pointer-events-none' : ''}`}
            >
              {/* Product Format Visual */}
              <div className="relative w-24 sm:w-full shrink-0 sm:aspect-[16/9] bg-[#EEF4F9] overflow-hidden">
                <ResponsiveImage
                  src={variant.image}
                  alt={variant.imageAlt}
                  width={320}
                  height={180}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
                {/* Selection checkbox button overlay */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggle();
                  }}
                  disabled={disabled || (!isSelected && !canIncrementAny)}
                  aria-pressed={isSelected}
                  aria-label={
                    isSelected
                      ? `Bỏ chọn ${variant.name}`
                      : `Chọn quy cách ${variant.name}`
                  }
                  className={`absolute top-2 right-2 w-6 h-6 rounded-full border flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#345EAA] ${
                    isSelected
                      ? 'bg-[#2F8E3B] border-[#2F8E3B] text-white shadow-xs'
                      : 'bg-white/92 border-[#9EB5CA] text-transparent hover:border-[#2F8E3B]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                </button>
              </div>

              {/* Card Body: Name, Description & Quantity Stepper */}
              <div className="flex-1 min-w-0 p-2.5 flex flex-col justify-between gap-1.5">
                <div>
                  <p className="font-display font-bold text-[13.5px] sm:text-[14px] text-[#112D52] leading-snug">
                    {variant.name}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#52677D] leading-snug">
                    {variant.shortDescription}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#EBF2F8]">
                  {isSelected ? (
                    <>
                      <span className="text-[11px] font-semibold text-[#1E7A34] whitespace-nowrap">
                        Đã chọn
                      </span>
                      <div className="inline-flex items-center gap-1 rounded-full bg-white border border-[#C6E8D0] p-0.5 shadow-2xs">
                        <button
                          type="button"
                          onClick={handleDecrease}
                          disabled={disabled}
                          aria-label={`Giảm số lượng ${variant.name}`}
                          className="w-7 h-7 sm:w-6.5 sm:h-6.5 rounded-full flex items-center justify-center text-[#142F63] hover:bg-[#EAF5FF] active:scale-95 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#345EAA]"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span
                          aria-live="polite"
                          className="min-w-[2.2rem] text-center font-display font-bold text-xs text-[#112D52] tabular-nums select-none"
                        >
                          {qty} {variant.unit}
                        </span>
                        <button
                          type="button"
                          onClick={handleIncrease}
                          disabled={disabled || !canIncrementAny}
                          aria-label={`Tăng số lượng ${variant.name}`}
                          className="w-7 h-7 sm:w-6.5 sm:h-6.5 rounded-full flex items-center justify-center text-[#142F63] hover:bg-[#EAF5FF] active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#345EAA]"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggle();
                      }}
                      disabled={disabled || !canIncrementAny}
                      className="w-full min-h-[32px] inline-flex items-center justify-center gap-1 rounded-xl bg-[#F0F7FF] hover:bg-[#E1F0FF] text-[#142F63] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#345EAA]"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Chọn quy cách</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
          {error}
        </p>
      )}
    </div>
  );
};
