import React from 'react';
import { ShoppingBasket } from 'lucide-react';
import { CampaignConfig } from '../../../config/campaignConfig';
import { PreorderSelectedItem } from '../../../services/preorderService';

interface OrderSummaryProps {
  config: CampaignConfig;
  selectedItems: PreorderSelectedItem[];
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  config,
  selectedItems,
}) => {
  const { product, formCopy } = config;

  return (
    <div className="rounded-2xl bg-[#E9F9EE] border border-[#C6E8D0] px-3.5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        <div className="w-9 h-9 rounded-xl bg-white border border-[#C6E8D0] flex items-center justify-center text-[#2F8E3B] shrink-0 mt-0.5">
          <ShoppingBasket className="w-4.5 h-4.5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xs sm:text-[13px] font-bold text-[#112D52]">
            {formCopy.summaryTitle} · {product.name}
          </p>

          {selectedItems.length > 0 ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-[#3C566E] tabular-nums">
              {selectedItems.map((item, idx) => (
                <React.Fragment key={item.id}>
                  <span>
                    {item.name}:{' '}
                    <strong className="text-[#112D52]">
                      {item.quantity} {item.unit}
                    </strong>
                  </span>
                  {idx < selectedItems.length - 1 && (
                    <span aria-hidden="true" className="text-[#9BB4C7]">
                      ·
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-xs text-[#991B1B] font-medium">
              Chưa chọn quy cách nào. Vui lòng chọn ít nhất 1 quy cách phía trên.
            </p>
          )}
        </div>
      </div>

      <div className="sm:border-l sm:border-[#C6E8D0] sm:pl-3.5 shrink-0 sm:max-w-[195px]">
        <p className="text-[11px] font-medium text-[#52677D]">Giá bán:</p>
        <p className="text-xs font-bold text-[#1E7A34] leading-snug">
          {product.pricePendingText}
        </p>
      </div>
    </div>
  );
};
