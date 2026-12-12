import React, { useCallback, useEffect, useMemo, useState } from 'react';

export type CurrencyIso = 'USD' | 'EUR' | 'GBP';
export type AvailabilityTier = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface MediaAsset {
  id: string;
  url: string;
  alt: string;
  colorKey?: string;
  angleLabel: string;
}

export interface ColorOption {
  key: string;
  label: string;
  hexCode: string;
}

export interface SizeOption {
  code: string;
  label: string;
  fitNote?: string;
}

export interface ProductVariant {
  sku: string;
  colorKey: string;
  sizeCode: string;
  priceCents: number;
  compareAtCents?: number;
  stockCount: number;
  reservedCount: number;
  estimatedShipDays: number;
}

export interface BundleAddon {
  id: string;
  title: string;
  subtitle: string;
  priceCents: number;
  originalCents?: number;
  stockCount: number;
}

export interface CartDispatchPayload {
  productId: string;
  variantSku: string;
  colorKey: string;
  sizeCode: string;
  quantity: number;
  addonIds: string[];
  giftWrap: boolean;
  giftMessage: string;
  grandTotalCents: number;
}

export interface PricingBreakdown {
  unitPriceCents: number;
  unitSavingsCents: number;
  itemsSubtotalCents: number;
  addonsRawCents: number;
  bundleDiscountCents: number;
  giftWrapCents: number;
  grandTotalCents: number;
}

export interface ProductDetailConfiguratorProps {
  productId: string;
  title: string;
  subtitle: string;
  currency?: CurrencyIso;
  media: MediaAsset[];
  colors: ColorOption[];
  sizes: SizeOption[];
  variants: ProductVariant[];
  addons: BundleAddon[];
  giftWrapFeeCents?: number;
  lowStockThreshold?: number;
  onDispatchToCart: (payload: CartDispatchPayload) => Promise<void> | void;
}

const MAX_GIFT_MESSAGE_LENGTH = 120;
const BUNDLE_DISCOUNT_THRESHOLD = 2;
const BUNDLE_DISCOUNT_RATE = 0.1;

const formatMoney = (cents: number, currency: CurrencyIso): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);

const getAvailableUnits = (variant?: ProductVariant): number =>
  variant ? Math.max(0, variant.stockCount - variant.reservedCount) : 0;

const classifyAvailability = (available: number, lowThreshold: number): AvailabilityTier => {
  if (available <= 0) return 'out_of_stock';
  if (available <= lowThreshold) return 'low_stock';
  return 'in_stock';
};

const calculatePricing = (
  variant: ProductVariant | undefined,
  quantity: number,
  selectedAddons: BundleAddon[],
  giftWrap: boolean,
  giftWrapFeeCents: number
): PricingBreakdown => {
  const unitPriceCents = variant ? variant.priceCents : 0;
  const compareAt = variant?.compareAtCents ?? unitPriceCents;
  const unitSavingsCents = Math.max(0, compareAt - unitPriceCents);
  const itemsSubtotalCents = unitPriceCents * quantity;
  const addonsRawCents = selectedAddons.reduce((sum, addon) => sum + addon.priceCents, 0);
  const bundleDiscountCents =
    selectedAddons.length >= BUNDLE_DISCOUNT_THRESHOLD
      ? Math.round(addonsRawCents * BUNDLE_DISCOUNT_RATE)
      : 0;
  const giftWrapCents = giftWrap ? giftWrapFeeCents : 0;

  return {
    unitPriceCents,
    unitSavingsCents,
    itemsSubtotalCents,
    addonsRawCents,
    bundleDiscountCents,
    giftWrapCents,
    grandTotalCents: itemsSubtotalCents + addonsRawCents - bundleDiscountCents + giftWrapCents,
  };
};

const ProductImageGallery: React.FC<{
  media: MediaAsset[];
  activeColorKey: string;
  activeIndex: number;
  isZoomed: boolean;
  onSelectIndex: (index: number) => void;
  onToggleZoom: () => void;
}> = ({ media, activeColorKey, activeIndex, isZoomed, onSelectIndex, onToggleZoom }) => {
  const orderedMedia = useMemo(() => {
    const colorMatched = media.filter((item) => item.colorKey === activeColorKey);
    const shared = media.filter((item) => item.colorKey !== activeColorKey);
    return [...colorMatched, ...shared];
  }, [media, activeColorKey]);

  const currentAsset = orderedMedia[activeIndex] ?? orderedMedia[0];
  const stepImage = (delta: number) => {
    if (orderedMedia.length === 0) return;
    onSelectIndex((activeIndex + delta + orderedMedia.length) % orderedMedia.length);
  };

  if (!currentAsset) {
    return <div className="pdp-gallery-empty">No product imagery available.</div>;
  }

  return (
    <div className="pdp-gallery">
      <div className={`pdp-gallery-stage ${isZoomed ? 'pdp-gallery-stage--zoomed' : ''}`}>
        <img src={currentAsset.url} alt={currentAsset.alt} />
        <div className="pdp-gallery-controls">
          <button type="button" aria-label="Previous image" onClick={() => stepImage(-1)}>Prev</button>
          <button type="button" aria-label="Toggle zoom" onClick={onToggleZoom}>
            {isZoomed ? 'Reset Zoom' : 'Zoom In'}
          </button>
          <button type="button" aria-label="Next image" onClick={() => stepImage(1)}>Next</button>
        </div>
        <span className="pdp-gallery-caption">{currentAsset.angleLabel}</span>
      </div>
      <div className="pdp-gallery-thumbs" role="list">
        {orderedMedia.map((asset, idx) => (
          <button
            key={asset.id}
            type="button"
            className={`pdp-thumb ${idx === activeIndex ? 'pdp-thumb--active' : ''}`}
            aria-label={`View ${asset.angleLabel}`}
            onClick={() => onSelectIndex(idx)}
          >
            <img src={asset.url} alt={asset.alt} />
          </button>
        ))}
      </div>
    </div>
  );
};

const ColorSwatchSelector: React.FC<{
  colors: ColorOption[];
  selectedColor: string;
  variants: ProductVariant[];
  onSelectColor: (colorKey: string) => void;
}> = ({ colors, selectedColor, variants, onSelectColor }) => (
  <fieldset className="pdp-color-fieldset">
    <legend>
      Color: <strong>{colors.find((c) => c.key === selectedColor)?.label ?? selectedColor}</strong>
    </legend>
    <div className="pdp-swatch-row">
      {colors.map((color) => {
        const hasAnyStock = variants.some((v) => v.colorKey === color.key && getAvailableUnits(v) > 0);
        const isSelected = color.key === selectedColor;
        return (
          <button
            key={color.key}
            type="button"
            aria-pressed={isSelected}
            disabled={!hasAnyStock}
            className={`pdp-swatch ${isSelected ? 'pdp-swatch--selected' : ''}`}
            onClick={() => onSelectColor(color.key)}
          >
            <span className="pdp-swatch-dot" style={{ backgroundColor: color.hexCode }} aria-hidden="true" />
            <span>{color.label}</span>
          </button>
        );
      })}
    </div>
  </fieldset>
);

const SizeMatrixSelector: React.FC<{
  sizes: SizeOption[];
  selectedColor: string;
  selectedSize: string;
  variants: ProductVariant[];
  lowStockThreshold: number;
  onSelectSize: (sizeCode: string) => void;
}> = ({ sizes, selectedColor, selectedSize, variants, lowStockThreshold, onSelectSize }) => {
  const [showFitGuide, setShowFitGuide] = useState<boolean>(false);

  return (
    <fieldset className="pdp-size-fieldset">
      <div className="pdp-size-header">
        <legend>Select Size</legend>
        <button type="button" onClick={() => setShowFitGuide((prev) => !prev)}>
          {showFitGuide ? 'Hide Fit Notes' : 'Fit Notes'}
        </button>
      </div>
      <div className="pdp-size-grid">
        {sizes.map((size) => {
          const variant = variants.find((v) => v.colorKey === selectedColor && v.sizeCode === size.code);
          const available = getAvailableUnits(variant);
          const tier = classifyAvailability(available, lowStockThreshold);
          const isSelected = size.code === selectedSize;

          return (
            <button
              key={size.code}
              type="button"
              disabled={tier === 'out_of_stock'}
              aria-pressed={isSelected}
              className={`pdp-size-btn pdp-size-btn--${tier} ${isSelected ? 'pdp-size-btn--selected' : ''}`}
              onClick={() => onSelectSize(size.code)}
            >
              <span>{size.label}</span>
              <small>
                {tier === 'out_of_stock' ? 'Sold Out' : tier === 'low_stock' ? `${available} left` : 'In Stock'}
              </small>
            </button>
          );
        })}
      </div>
      {showFitGuide && (
        <ul className="pdp-fit-notes">
          {sizes.filter((s) => Boolean(s.fitNote)).map((s) => (
            <li key={s.code}>
              <strong>{s.label}:</strong> {s.fitNote}
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
};

const StockStatusBanner: React.FC<{ variant?: ProductVariant; lowStockThreshold: number }> = ({
  variant,
  lowStockThreshold,
}) => {
  if (!variant) {
    return (
      <div className="pdp-stock-banner pdp-stock-banner--unavailable">
        Select a valid color and size combination.
      </div>
    );
  }
  const available = getAvailableUnits(variant);
  const tier = classifyAvailability(available, lowStockThreshold);

  return (
    <div className={`pdp-stock-banner pdp-stock-banner--${tier}`} role="status">
      {tier === 'out_of_stock' && <span>Currently out of stock for SKU {variant.sku}.</span>}
      {tier === 'low_stock' && (
        <span>
          Low stock: only {available} units left (SKU {variant.sku}). Ships in {variant.estimatedShipDays} day(s).
        </span>
      )}
      {tier === 'in_stock' && (
        <span>
          In stock ({available} available, SKU {variant.sku}) — dispatches within {variant.estimatedShipDays} business day(s).
        </span>
      )}
    </div>
  );
};

const BundleAddonsPanel: React.FC<{
  addons: BundleAddon[];
  selectedAddonIds: string[];
  currency: CurrencyIso;
  onToggleAddon: (addonId: string) => void;
}> = ({ addons, selectedAddonIds, currency, onToggleAddon }) => {
  if (addons.length === 0) return null;
  const remainingForDiscount = Math.max(0, BUNDLE_DISCOUNT_THRESHOLD - selectedAddonIds.length);

  return (
    <section className="pdp-addons-panel">
      <header className="pdp-addons-header">
        <h3>Complete Your Setup</h3>
        <small>
          {remainingForDiscount === 0
            ? '10% bundle discount unlocked on add-ons!'
            : `Select ${remainingForDiscount} more add-on(s) to save 10% on accessories.`}
        </small>
      </header>
      <div className="pdp-addons-list">
        {addons.map((addon) => {
          const isChecked = selectedAddonIds.includes(addon.id);
          return (
            <label
              key={addon.id}
              className={`pdp-addon-card ${isChecked ? 'pdp-addon-card--checked' : ''}`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                disabled={addon.stockCount <= 0}
                onChange={() => onToggleAddon(addon.id)}
              />
              <div className="pdp-addon-info">
                <strong>{addon.title}</strong>
                <span>{addon.subtitle}</span>
              </div>
              <div className="pdp-addon-price">
                <span>{formatMoney(addon.priceCents, currency)}</span>
                {addon.originalCents && addon.originalCents > addon.priceCents && (
                  <del>{formatMoney(addon.originalCents, currency)}</del>
                )}
              </div>
            </label>
          );
        })}
      </div>
    </section>
  );
};

export const ProductDetailConfigurator: React.FC<ProductDetailConfiguratorProps> = ({
  productId,
  title,
  subtitle,
  currency = 'USD',
  media,
  colors,
  sizes,
  variants,
  addons,
  giftWrapFeeCents = 499,
  lowStockThreshold = 5,
  onDispatchToCart,
}) => {
  const [selectedColor, setSelectedColor] = useState<string>(colors[0]?.key ?? '');
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0]?.code ?? '');
  const [activeMediaIndex, setActiveMediaIndex] = useState<number>(0);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [giftWrap, setGiftWrap] = useState<boolean>(false);
  const [giftMessage, setGiftMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');

  const activeVariant = useMemo(
    () => variants.find((v) => v.colorKey === selectedColor && v.sizeCode === selectedSize),
    [variants, selectedColor, selectedSize]
  );
  const availableUnits = getAvailableUnits(activeVariant);

  useEffect(() => {
    setActiveMediaIndex(0);
    setFeedbackMessage('');
  }, [selectedColor]);

  useEffect(() => {
    if (availableUnits > 0 && quantity > availableUnits) {
      setQuantity(availableUnits);
    }
  }, [availableUnits, quantity]);

  const selectedAddons = useMemo(
    () => addons.filter((addon) => selectedAddonIds.includes(addon.id)),
    [addons, selectedAddonIds]
  );
  const pricing = useMemo(
    () => calculatePricing(activeVariant, quantity, selectedAddons, giftWrap, giftWrapFeeCents),
    [activeVariant, quantity, selectedAddons, giftWrap, giftWrapFeeCents]
  );

  const toggleAddon = useCallback((addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  }, []);

  const handleDispatch = async () => {
    if (!activeVariant || availableUnits <= 0 || isSubmitting) return;
    setIsSubmitting(true);
    setFeedbackMessage('');
    try {
      await onDispatchToCart({
        productId,
        variantSku: activeVariant.sku,
        colorKey: selectedColor,
        sizeCode: selectedSize,
        quantity,
        addonIds: selectedAddonIds,
        giftWrap,
        giftMessage: giftWrap ? giftMessage.trim() : '',
        grandTotalCents: pricing.grandTotalCents,
      });
      setFeedbackMessage(`Added ${quantity} x ${activeVariant.sku} to cart.`);
    } catch (error) {
      setFeedbackMessage(error instanceof Error ? error.message : 'Unable to add item to cart.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pdp-configurator-layout">
      <ProductImageGallery
        media={media}
        activeColorKey={selectedColor}
        activeIndex={activeMediaIndex}
        isZoomed={isZoomed}
        onSelectIndex={setActiveMediaIndex}
        onToggleZoom={() => setIsZoomed((prev) => !prev)}
      />

      <div className="pdp-configuration-column">
        <header className="pdp-product-header">
          <h1>{title}</h1>
          <p>{subtitle}</p>
          <div className="pdp-price-line">
            <strong>{formatMoney(pricing.unitPriceCents, currency)}</strong>
            {pricing.unitSavingsCents > 0 && activeVariant?.compareAtCents && (
              <>
                <del>{formatMoney(activeVariant.compareAtCents, currency)}</del>
                <span className="pdp-savings-pill">Save {formatMoney(pricing.unitSavingsCents, currency)}</span>
              </>
            )}
          </div>
        </header>

        <ColorSwatchSelector colors={colors} selectedColor={selectedColor} variants={variants} onSelectColor={setSelectedColor} />
        <SizeMatrixSelector
          sizes={sizes}
          selectedColor={selectedColor}
          selectedSize={selectedSize}
          variants={variants}
          lowStockThreshold={lowStockThreshold}
          onSelectSize={setSelectedSize}
        />
        <StockStatusBanner variant={activeVariant} lowStockThreshold={lowStockThreshold} />
        <BundleAddonsPanel addons={addons} selectedAddonIds={selectedAddonIds} currency={currency} onToggleAddon={toggleAddon} />

        <section className="pdp-gift-section">
          <label>
            <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} />
            Add gift wrap (+{formatMoney(giftWrapFeeCents, currency)})
          </label>
          {giftWrap && (
            <textarea
              maxLength={MAX_GIFT_MESSAGE_LENGTH}
              placeholder="Optional gift note..."
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
            />
          )}
        </section>

        <footer className="pdp-order-footer">
          <div className="pdp-qty-stepper">
            <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((q) => Math.max(1, q - 1))}>-</button>
            <span>{quantity}</span>
            <button type="button" aria-label="Increase quantity" disabled={quantity >= availableUnits} onClick={() => setQuantity((q) => Math.min(availableUnits, q + 1))}>+</button>
          </div>
          <div className="pdp-total-summary">
            <div>Items: {formatMoney(pricing.itemsSubtotalCents, currency)}</div>
            {pricing.addonsRawCents > 0 && <div>Add-ons: {formatMoney(pricing.addonsRawCents, currency)}</div>}
            {pricing.bundleDiscountCents > 0 && <div>Bundle Savings: -{formatMoney(pricing.bundleDiscountCents, currency)}</div>}
            <div className="pdp-grand-total">Total: {formatMoney(pricing.grandTotalCents, currency)}</div>
          </div>
          <button
            type="button"
            className="pdp-add-to-cart-btn"
            disabled={!activeVariant || availableUnits <= 0 || isSubmitting}
            onClick={() => void handleDispatch()}
          >
            {isSubmitting
              ? 'Adding to Cart...'
              : availableUnits <= 0
              ? 'Out of Stock'
              : `Add to Cart — ${formatMoney(pricing.grandTotalCents, currency)}`}
          </button>
          {feedbackMessage && <p className="pdp-feedback-message" role="status">{feedbackMessage}</p>}
        </footer>
      </div>
    </div>
  );
};
