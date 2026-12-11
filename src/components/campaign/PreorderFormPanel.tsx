import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ShoppingCart } from 'lucide-react';
import {
  CampaignConfig,
  CampaignDeliveryOption,
  PreorderVariantId,
} from '../../config/campaignConfig';
import { ProductEntryPoint } from '../../config/productDiscoveryConfig';
import {
  PreorderFormValues,
  PreorderSubmitSuccess,
  PreorderVariantQuantities,
  extractUtmMetadata,
  generateRequestId,
  getSelectedPreorderItems,
  getTotalPreorderQuantity,
  submitPreorder,
  validatePreorderForm,
} from '../../services/preorderService';
import { trackEvent } from '../../utils/analytics';
import { ProductCard } from './modal/ProductCard';
import { CustomerForm } from './modal/CustomerForm';
import { OrderSummary } from './modal/OrderSummary';
import { ConsentCheckbox } from './modal/ConsentCheckbox';
import { SubmitButton } from './modal/SubmitButton';
import { SuccessScreen } from './modal/SuccessScreen';

export interface PreorderFormPanelProps {
  config: CampaignConfig;
  entryPoint: ProductEntryPoint;
  resetSignal?: number;
  initialQuantity?: number;
  initialDeliveryMethod?: CampaignDeliveryOption['value'];
  variant?: 'modal' | 'page';
  headingId?: string;
  onCompleteAction: () => void;
  onSuccessSubmitted?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
}

function createInitialVariantQuantities(
  config: CampaignConfig,
  initialQuantity?: number
): PreorderVariantQuantities {
  const safeDefaultWhole =
    typeof initialQuantity === 'number' &&
    Number.isInteger(initialQuantity) &&
    initialQuantity >= 1
      ? Math.min(config.product.maxQuantityPerOrder, initialQuantity)
      : config.productVariants.find((v) => v.id === 'whole')?.defaultQuantity ?? 1;

  return {
    whole: safeDefaultWhole,
    half: config.productVariants.find((v) => v.id === 'half')?.defaultQuantity ?? 0,
    live: config.productVariants.find((v) => v.id === 'live')?.defaultQuantity ?? 0,
  };
}

function createInitialValues(
  config: CampaignConfig,
  initialQuantity?: number,
  initialDeliveryMethod?: CampaignDeliveryOption['value']
): PreorderFormValues {
  const variantQuantities = createInitialVariantQuantities(config, initialQuantity);
  const totalQty = Object.values(variantQuantities).reduce((sum, n) => sum + n, 0);

  return {
    quantity: totalQty,
    variantQuantities,
    customerName: '',
    phone: '',
    address: '',
    deliveryMethod:
      initialDeliveryMethod || config.deliveryOptions[0]?.value || 'Giao hàng tận nơi',
    note: '',
    privacyAccepted: false,
    companyWebsite: '',
  };
}

export const PreorderFormPanel: React.FC<PreorderFormPanelProps> = ({
  config,
  entryPoint,
  resetSignal = 0,
  initialQuantity,
  initialDeliveryMethod,
  variant = 'modal',
  headingId = 'preorder-modal-title',
  onCompleteAction,
  onSuccessSubmitted,
  onSubmittingChange,
}) => {
  const [values, setValues] = useState<PreorderFormValues>(() =>
    createInitialValues(config, initialQuantity, initialDeliveryMethod)
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<PreorderSubmitSuccess | null>(null);

  const requestIdRef = useRef<string>(generateRequestId());
  const hasStartedFormRef = useRef(false);

  useEffect(() => {
    setFieldErrors({});
    setSubmitError('');
    setSuccessData(null);
    setValues(createInitialValues(config, initialQuantity, initialDeliveryMethod));
    requestIdRef.current = generateRequestId();
    hasStartedFormRef.current = false;
  }, [resetSignal, config, initialQuantity, initialDeliveryMethod]);

  useEffect(() => {
    onSubmittingChange?.(isSubmitting);
  }, [isSubmitting, onSubmittingChange]);

  const variantQuantities: PreorderVariantQuantities = useMemo(
    () =>
      values.variantQuantities ||
      createInitialVariantQuantities(config, values.quantity),
    [values.variantQuantities, values.quantity, config]
  );

  const selectedItems = useMemo(
    () =>
      getSelectedPreorderItems(
        variantQuantities,
        config.productVariants,
        values.quantity
      ),
    [variantQuantities, config.productVariants, values.quantity]
  );

  const totalQuantity = useMemo(
    () => getTotalPreorderQuantity(values),
    [values]
  );

  const handleFirstInteract = () => {
    if (hasStartedFormRef.current) return;
    hasStartedFormRef.current = true;
    const utm = extractUtmMetadata();
    trackEvent('preorder_form_start', {
      entry_point: entryPoint,
      campaign_id: config.campaignId,
      product_id: config.product.id,
      utm_source: utm.utmSource || undefined,
      utm_medium: utm.utmMedium || undefined,
      utm_campaign: utm.utmCampaign || undefined,
    });
  };

  const handleFieldChange = <K extends keyof PreorderFormValues>(
    field: K,
    nextVal: PreorderFormValues[K]
  ) => {
    requestIdRef.current = generateRequestId();
    setValues((prev) => ({ ...prev, [field]: nextVal }));
    setSubmitError('');
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleVariantQuantityChange = (
    variantId: PreorderVariantId,
    nextQty: number
  ) => {
    handleFirstInteract();
    const clamped = Math.max(0, Math.min(config.product.maxQuantityPerOrder, nextQty));
    requestIdRef.current = generateRequestId();

    setValues((prev) => {
      const currentMap =
        prev.variantQuantities ||
        createInitialVariantQuantities(config, prev.quantity);
      const otherTotal = Object.entries(currentMap).reduce(
        (sum, [key, qty]) => (key === variantId ? sum : sum + qty),
        0
      );
      const allowedForVariant = Math.max(
        0,
        Math.min(clamped, config.product.maxQuantityPerOrder - otherTotal)
      );
      const nextMap: PreorderVariantQuantities = {
        ...currentMap,
        [variantId]: allowedForVariant,
      };
      const nextTotal = otherTotal + allowedForVariant;

      trackEvent('preorder_quantity_change', {
        entry_point: entryPoint,
        campaign_id: config.campaignId,
        product_id: config.product.id,
        variant_id: variantId,
        quantity: nextTotal,
      });

      return {
        ...prev,
        variantQuantities: nextMap,
        quantity: nextTotal,
      };
    });

    setSubmitError('');
    if (fieldErrors.quantity) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy.quantity;
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validatePreorderForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setSubmitError(Object.values(validationErrors)[0]);
      trackEvent('preorder_submit_error', {
        entry_point: entryPoint,
        campaign_id: config.campaignId,
        product_id: config.product.id,
        error_code: 'CLIENT_VALIDATION',
      });
      return;
    }

    setFieldErrors({});
    setSubmitError('');
    setIsSubmitting(true);

    const utm = extractUtmMetadata();
    trackEvent('preorder_form_submit', {
      entry_point: entryPoint,
      campaign_id: config.campaignId,
      product_id: config.product.id,
      quantity: totalQuantity,
      variant_count: selectedItems.length,
      delivery_method: values.deliveryMethod,
      utm_source: utm.utmSource || undefined,
      utm_medium: utm.utmMedium || undefined,
      utm_campaign: utm.utmCampaign || undefined,
    });

    const result = await submitPreorder(values, requestIdRef.current, entryPoint);
    setIsSubmitting(false);

    if (result.ok === false) {
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      setSubmitError(result.message);
      trackEvent('preorder_submit_error', {
        entry_point: entryPoint,
        campaign_id: config.campaignId,
        product_id: config.product.id,
        error_code: result.error,
      });
      return;
    }

    // Fire generate_lead strictly AFTER verified Google Sheets write
    trackEvent('generate_lead', {
      lead_type: 'campaign_preorder',
      entry_point: entryPoint,
      campaign_id: config.campaignId,
      product_id: config.product.id,
      quantity: totalQuantity,
      utm_source: utm.utmSource || undefined,
      utm_medium: utm.utmMedium || undefined,
      utm_campaign: utm.utmCampaign || undefined,
    });

    onSuccessSubmitted?.();
    setSuccessData(result);
    if (variant === 'page' && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (successData) {
    return (
      <div className="flex-1 p-5 sm:p-7 lg:p-8">
        <SuccessScreen
          config={config}
          orderCode={successData.orderCode}
          customerName={values.customerName.trim()}
          selectedItems={selectedItems}
          status={successData.status}
          onClose={onCompleteAction}
        />
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex-1 flex flex-col justify-between"
    >
      <div
        className={
          variant === 'page'
            ? 'p-4 sm:p-6 lg:px-7 lg:pt-6 lg:pb-4 space-y-4'
            : 'p-4 sm:p-5 lg:px-7 lg:pt-5 lg:pb-3 space-y-3.5'
        }
      >
        {/* Form Header */}
        <div className={variant === 'modal' ? 'pr-10' : ''}>
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E8F8EC] border border-[#BBE7C7] text-[#2F8E3B] flex items-center justify-center shrink-0">
              <ShoppingCart className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              {variant === 'page' ? (
                <h1
                  id={headingId}
                  className="font-display font-extrabold text-[19px] sm:text-2xl text-[#112D52] leading-tight tracking-tight"
                >
                  {config.formCopy.title}
                </h1>
              ) : (
                <h2
                  id={headingId}
                  className="font-display font-extrabold text-xl sm:text-[22px] text-[#112D52] leading-tight tracking-tight"
                >
                  {config.formCopy.title}
                </h2>
              )}
              <p className="text-xs sm:text-[13px] text-[#52677D] mt-0.5">
                {config.formCopy.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Part 01 — Multi-Format Selection */}
        <section aria-label="Phần 1: Lựa chọn quy cách">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#2F8E3B] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <h2 className="font-display font-bold text-sm sm:text-[15px] text-[#112D52]">
                {config.formCopy.productSectionTitle}
              </h2>
            </div>
            <span className="text-[11.5px] text-[#52677D]">
              {config.formCopy.productSectionHint}
            </span>
          </div>

          <ProductCard
            variants={config.productVariants}
            quantities={variantQuantities}
            totalQuantity={totalQuantity}
            maxTotalQuantity={config.product.maxQuantityPerOrder}
            disabled={isSubmitting}
            error={fieldErrors.quantity}
            onQuantityChange={handleVariantQuantityChange}
          />
        </section>

        {/* Part 02 — Customer Order Details */}
        <section aria-label="Phần 2: Thông tin đặt hàng">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-5 h-5 rounded-full bg-[#2F8E3B] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <h2 className="font-display font-bold text-sm sm:text-[15px] text-[#112D52]">
              {config.formCopy.customerSectionTitle}
            </h2>
          </div>

          <CustomerForm
            config={config}
            values={values}
            errors={fieldErrors}
            disabled={isSubmitting}
            onFieldChange={handleFieldChange}
            onFirstInteract={handleFirstInteract}
          />
        </section>

        {/* Part 03 — Order Summary */}
        <OrderSummary config={config} selectedItems={selectedItems} />

        {/* Part 04 — Privacy Consent */}
        <ConsentCheckbox
          config={config}
          checked={values.privacyAccepted}
          disabled={isSubmitting}
          error={fieldErrors.privacyAccepted}
          onChange={(checked) => handleFieldChange('privacyAccepted', checked)}
        />

        {/* Global Submit Error Alert */}
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-medium leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}
      </div>

      {/* Sticky Footer Submit CTA on Mobile (safe-area aware), Inline Bottom on Desktop */}
      <div
        className={
          variant === 'page'
            ? 'sticky bottom-0 z-30 bg-[#F7FBFF]/95 backdrop-blur-md lg:static lg:bg-transparent lg:backdrop-blur-none border-t border-[#DCEAF6] lg:border-t-0 px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-7 lg:pt-1 lg:pb-6 shadow-[0_-8px_24px_rgba(17,45,82,0.06)] lg:shadow-none'
            : 'sticky bottom-0 z-20 bg-[#F7FBFF]/95 backdrop-blur-md border-t border-[#E1EDF8] px-4 py-3 sm:px-5 lg:px-7 lg:py-3.5'
        }
      >
        <SubmitButton
          label={config.formCopy.submitLabel}
          submittingLabel={config.formCopy.submittingLabel}
          isSubmitting={isSubmitting}
        />
      </div>
    </form>
  );
};
