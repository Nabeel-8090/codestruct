import React, { useMemo, useState } from 'react';

const FREE_SHIPPING_THRESHOLD = 120;
const GIFT_WRAP_FEE_PER_ITEM = 4.5;
const MAX_NOTE_LENGTH = 180;

const PROMO_CATALOG = {
  SAVE15: { code: 'SAVE15', type: 'percent', value: 15, minSubtotal: 60, label: '15% off orders $60+' },
  TAKE25: { code: 'TAKE25', type: 'fixed', value: 25, minSubtotal: 140, label: '$25 off orders $140+' },
  SHIPFREE: { code: 'SHIPFREE', type: 'free_shipping', value: 0, minSubtotal: 35, label: 'Free standard shipping $35+' },
  MEMBER10: { code: 'MEMBER10', type: 'percent', value: 10, minSubtotal: 0, label: '10% member discount' },
};

const SHIPPING_REGIONS = {
  US: { label: 'United States', taxRate: 0.0825, postalRegex: /^\d{5}(-\d{4})?$/, postalHint: '5-digit ZIP' },
  CA: { label: 'Canada', taxRate: 0.13, postalRegex: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, postalHint: 'A1A 1A1' },
  UK: { label: 'United Kingdom', taxRate: 0.2, postalRegex: /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/, postalHint: 'SW1A 1AA' },
  EU: { label: 'European Union', taxRate: 0.19, postalRegex: /^\d{4,6}$/, postalHint: '4-6 digits' },
};

const SHIPPING_METHODS = [
  { id: 'standard', name: 'Standard Ground', baseCost: 8.95, freeEligible: true, etaDays: '4–6 business days' },
  { id: 'express', name: 'Express Air', baseCost: 18.5, freeEligible: false, etaDays: '2–3 business days' },
  { id: 'overnight', name: 'Priority Overnight', baseCost: 32.0, freeEligible: false, etaDays: 'Next business day' },
];

const formatCurrency = (amount) => `$${Number(amount || 0).toFixed(2)}`;

function validatePromoCode(rawCode, subtotal) {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return { valid: false, error: 'Enter a promo code to apply.' };
  const promo = PROMO_CATALOG[normalized];
  if (!promo) return { valid: false, error: `Code "${normalized}" was not recognized.` };
  if (subtotal < promo.minSubtotal) {
    return { valid: false, error: `${promo.code} requires a subtotal of at least ${formatCurrency(promo.minSubtotal)}.` };
  }
  return { valid: true, promo, error: '' };
}

function validatePostalCode(regionKey, postalCode) {
  const trimmed = postalCode.trim();
  if (!trimmed) return { valid: true, error: '' };
  const region = SHIPPING_REGIONS[regionKey] || SHIPPING_REGIONS.US;
  return region.postalRegex.test(trimmed)
    ? { valid: true, error: '' }
    : { valid: false, error: `Invalid postal format (expected ${region.postalHint}).` };
}

function calculateCartTotals({ items, appliedPromo, regionKey, shippingMethodId }) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const compareSavings = items.reduce((sum, item) => {
    const compare = item.compareAtPrice > item.price ? item.compareAtPrice : item.price;
    return sum + (compare - item.price) * item.quantity;
  }, 0);
  const giftWrapTotal = items.reduce((sum, item) => sum + (item.giftWrap ? GIFT_WRAP_FEE_PER_ITEM * item.quantity : 0), 0);

  let promoDiscount = 0;
  let hasFreeShippingPromo = false;
  if (appliedPromo && subtotal >= appliedPromo.minSubtotal) {
    if (appliedPromo.type === 'percent') promoDiscount = subtotal * (appliedPromo.value / 100);
    else if (appliedPromo.type === 'fixed') promoDiscount = Math.min(subtotal, appliedPromo.value);
    else if (appliedPromo.type === 'free_shipping') hasFreeShippingPromo = true;
  }

  const discountedSubtotal = Math.max(0, subtotal - promoDiscount);
  const method = SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || SHIPPING_METHODS[0];
  const qualifiesForFreeStandard = subtotal >= FREE_SHIPPING_THRESHOLD || hasFreeShippingPromo;
  const shippingCost = items.length === 0 ? 0 : (method.freeEligible && qualifiesForFreeStandard ? 0 : method.baseCost);
  const region = SHIPPING_REGIONS[regionKey] || SHIPPING_REGIONS.US;
  const taxableAmount = discountedSubtotal + giftWrapTotal;
  const estimatedTax = taxableAmount * region.taxRate;

  return {
    itemCount,
    subtotal,
    compareSavings,
    giftWrapTotal,
    promoDiscount,
    shippingCost,
    estimatedTax,
    grandTotal: taxableAmount + shippingCost + estimatedTax,
    remainingForFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    freeShippingProgress: Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)),
    qualifiesForFreeStandard,
  };
}

function useShoppingCart({ initialItems, initialSavedItems, onCheckout }) {
  const [items, setItems] = useState(initialItems);
  const [savedItems, setSavedItems] = useState(initialSavedItems);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [regionKey, setRegionKey] = useState('US');
  const [postalCode, setPostalCode] = useState('');
  const [shippingMethodId, setShippingMethodId] = useState('standard');
  const [orderNote, setOrderNote] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const totals = useMemo(
    () => calculateCartTotals({ items, appliedPromo, regionKey, shippingMethodId }),
    [items, appliedPromo, regionKey, shippingMethodId],
  );
  const postalValidation = useMemo(() => validatePostalCode(regionKey, postalCode), [regionKey, postalCode]);

  const updateItemQuantity = (itemId, nextQty) => {
    setItems((prev) => prev
      .map((item) => (item.id === itemId ? { ...item, quantity: Math.max(0, Math.min(item.maxStock || 99, nextQty)) } : item))
      .filter((item) => item.quantity > 0));
  };

  const toggleGiftWrap = (itemId) => {
    setItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, giftWrap: !item.giftWrap } : item)));
  };

  const removeItem = (itemId) => setItems((prev) => prev.filter((item) => item.id !== itemId));

  const saveForLater = (itemId) => {
    const target = items.find((item) => item.id === itemId);
    if (!target) return;
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    setSavedItems((prev) => (prev.some((s) => s.id === itemId) ? prev : [...prev, target]));
  };

  const moveToCart = (itemId) => {
    const target = savedItems.find((item) => item.id === itemId);
    if (!target) return;
    setSavedItems((prev) => prev.filter((item) => item.id !== itemId));
    setItems((prev) => [...prev, { ...target, quantity: Math.max(1, target.quantity || 1) }]);
  };

  const removeSavedItem = (itemId) => setSavedItems((prev) => prev.filter((item) => item.id !== itemId));

  const applyPromoCode = (event) => {
    event.preventDefault();
    const result = validatePromoCode(promoInput, totals.subtotal);
    if (!result.valid) {
      setPromoError(result.error);
      return;
    }
    setAppliedPromo(result.promo);
    setPromoError('');
    setPromoInput('');
  };

  const clearPromoCode = () => {
    setAppliedPromo(null);
    setPromoError('');
  };

  const clearCart = () => {
    setItems([]);
    setAppliedPromo(null);
    setConfirmClear(false);
  };

  const submitCheckout = async () => {
    if (items.length === 0) return;
    if (!postalValidation.valid) {
      setCheckoutError('Please fix the postal code before proceeding.');
      return;
    }
    setCheckoutError('');
    setIsCheckingOut(true);
    try {
      if (onCheckout) {
        await onCheckout({
          items,
          appliedPromo: appliedPromo?.code || null,
          shipping: { regionKey, postalCode: postalCode.trim(), methodId: shippingMethodId },
          orderNote: orderNote.trim(),
          totals,
        });
      }
    } catch (err) {
      setCheckoutError(err?.message || 'Checkout could not be started.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return {
    items, savedItems, promoInput, setPromoInput, appliedPromo, promoError,
    regionKey, setRegionKey, postalCode, setPostalCode, postalValidation,
    shippingMethodId, setShippingMethodId, orderNote, setOrderNote,
    confirmClear, setConfirmClear, isCheckingOut, checkoutError, totals,
    updateItemQuantity, toggleGiftWrap, removeItem, saveForLater, moveToCart,
    removeSavedItem, applyPromoCode, clearPromoCode, clearCart, submitCheckout,
  };
}

function CartDrawerHeader({ itemCount, confirmClear, onToggleConfirmClear, onClearCart, onClose }) {
  return (
    <header className="cart-drawer-header">
      <div className="cart-title-group">
        <h2 className="cart-title">Your Bag</h2>
        <span className="cart-count-pill">{itemCount} items</span>
      </div>
      <div className="cart-header-actions">
        {itemCount > 0 && (
          confirmClear ? (
            <div className="clear-confirm-group">
              <button type="button" className="confirm-clear-btn" onClick={onClearCart}>Confirm Empty</button>
              <button type="button" className="cancel-clear-btn" onClick={() => onToggleConfirmClear(false)}>Cancel</button>
            </div>
          ) : (
            <button type="button" className="clear-bag-btn" onClick={() => onToggleConfirmClear(true)}>Empty Bag</button>
          )
        )}
        <button type="button" className="drawer-close-btn" onClick={onClose} aria-label="Close bag">×</button>
      </div>
    </header>
  );
}

function FreeShippingBanner({ remaining, progress, unlocked }) {
  return (
    <div className="shipping-progress-banner">
      <p className="shipping-progress-text">
        {unlocked ? 'Free standard shipping unlocked for this order.' : `Add ${formatCurrency(remaining)} more to unlock free standard shipping.`}
      </p>
      <div className="shipping-progress-track">
        <div className="shipping-progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

function CartLineItem({ item, onQuantityChange, onToggleGiftWrap, onSaveForLater, onRemove }) {
  const maxStock = item.maxStock || 99;
  const atLimit = item.quantity >= maxStock;

  return (
    <li className="cart-line-item">
      <div className="item-thumbnail" aria-hidden="true">{item.sku?.slice(0, 2) || 'IT'}</div>
      <div className="item-details">
        <div className="item-top-row">
          <div>
            <h3 className="item-name">{item.name}</h3>
            {item.variant && <p className="item-variant">{item.variant}</p>}
          </div>
          <div className="item-price-col">
            <strong className="item-line-price">{formatCurrency(item.price * item.quantity)}</strong>
            {item.compareAtPrice > item.price && (
              <span className="item-compare-price">{formatCurrency(item.compareAtPrice * item.quantity)}</span>
            )}
          </div>
        </div>
        <div className="item-controls-row">
          <div className="qty-stepper" aria-label={`Quantity for ${item.name}`}>
            <button type="button" onClick={() => onQuantityChange(item.id, item.quantity - 1)} aria-label="Decrease quantity">-</button>
            <span className="qty-value">{item.quantity}</span>
            <button type="button" onClick={() => onQuantityChange(item.id, item.quantity + 1)} disabled={atLimit} aria-label="Increase quantity">+</button>
          </div>
          <label className="gift-wrap-toggle">
            <input type="checkbox" checked={Boolean(item.giftWrap)} onChange={() => onToggleGiftWrap(item.id)} />
            <span>Gift wrap (+{formatCurrency(GIFT_WRAP_FEE_PER_ITEM)})</span>
          </label>
        </div>
        {atLimit && <p className="stock-limit-note">Maximum stock reached ({maxStock} available).</p>}
        <div className="item-links-row">
          <button type="button" className="text-action-btn" onClick={() => onSaveForLater(item.id)}>Save for later</button>
          <button type="button" className="text-action-btn danger" onClick={() => onRemove(item.id)}>Remove</button>
        </div>
      </div>
    </li>
  );
}

function SavedItemsSection({ savedItems, onMoveToCart, onRemoveSaved }) {
  const [expanded, setExpanded] = useState(true);
  if (savedItems.length === 0) return null;

  return (
    <section className="saved-items-section">
      <button type="button" className="saved-toggle-btn" onClick={() => setExpanded((prev) => !prev)}>
        Saved for later ({savedItems.length}) {expanded ? '▾' : '▸'}
      </button>
      {expanded && (
        <ul className="saved-items-list">
          {savedItems.map((item) => (
            <li key={item.id} className="saved-item-row">
              <div>
                <span className="saved-item-name">{item.name}</span>
                <span className="saved-item-price">{formatCurrency(item.price)}</span>
              </div>
              <div className="saved-item-actions">
                <button type="button" onClick={() => onMoveToCart(item.id)}>Move to bag</button>
                <button type="button" onClick={() => onRemoveSaved(item.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PromoCodePanel({ promoInput, appliedPromo, promoError, onInputChange, onApply, onRemove }) {
  return (
    <section className="promo-panel">
      <form onSubmit={onApply} className="promo-form">
        <input
          type="text"
          value={promoInput}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Promo code (e.g. SAVE15)"
          aria-label="Promo code"
          className="promo-input"
        />
        <button type="submit" className="promo-apply-btn">Apply</button>
      </form>
      {promoError && <p className="promo-error" role="alert">{promoError}</p>}
      {appliedPromo && (
        <div className="applied-promo-chip">
          <span>{appliedPromo.code} — {appliedPromo.label}</span>
          <button type="button" onClick={onRemove} aria-label="Remove promo code">×</button>
        </div>
      )}
    </section>
  );
}

function ShippingEstimatorPanel({
  regionKey, postalCode, postalValidation, selectedMethodId, qualifiesForFreeStandard,
  onRegionChange, onPostalChange, onMethodChange,
}) {
  return (
    <section className="shipping-estimator-panel">
      <h3 className="panel-heading">Shipping Estimator</h3>
      <div className="estimator-inputs">
        <select value={regionKey} onChange={(e) => onRegionChange(e.target.value)} aria-label="Destination region">
          {Object.entries(SHIPPING_REGIONS).map(([key, cfg]) => (
            <option key={key} value={key}>{cfg.label}</option>
          ))}
        </select>
        <input type="text" value={postalCode} onChange={(e) => onPostalChange(e.target.value)} placeholder="Postal / ZIP" aria-label="Postal or ZIP code" />
      </div>
      {!postalValidation.valid && <p className="estimator-error" role="alert">{postalValidation.error}</p>}
      <div className="shipping-methods-list">
        {SHIPPING_METHODS.map((method) => {
          const isFree = method.freeEligible && qualifiesForFreeStandard;
          return (
            <label key={method.id} className="shipping-method-option">
              <input type="radio" name="shipping-method" checked={selectedMethodId === method.id} onChange={() => onMethodChange(method.id)} />
              <span className="method-info">
                <strong>{method.name}</strong>
                <small>{method.etaDays}</small>
              </span>
              <span className="method-cost">{isFree ? 'FREE' : formatCurrency(method.baseCost)}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

function CheckoutSummaryPanel({ totals, regionKey, isCheckingOut, checkoutError, disabled, onCheckout }) {
  const taxPct = ((SHIPPING_REGIONS[regionKey] || SHIPPING_REGIONS.US).taxRate * 100).toFixed(2);
  const summaryRows = [
    { label: 'Subtotal', value: formatCurrency(totals.subtotal) },
    totals.compareSavings > 0 ? { label: 'Item savings', value: `-${formatCurrency(totals.compareSavings)}`, tone: 'savings' } : null,
    totals.promoDiscount > 0 ? { label: 'Promo discount', value: `-${formatCurrency(totals.promoDiscount)}`, tone: 'savings' } : null,
    totals.giftWrapTotal > 0 ? { label: 'Gift wrapping', value: formatCurrency(totals.giftWrapTotal) } : null,
    { label: 'Shipping', value: totals.shippingCost === 0 ? 'FREE' : formatCurrency(totals.shippingCost) },
    { label: `Estimated tax (${taxPct}%)`, value: formatCurrency(totals.estimatedTax) },
  ].filter(Boolean);

  return (
    <footer className="checkout-summary-panel">
      <dl className="summary-lines">
        {summaryRows.map((row) => (
          <div key={row.label} className={`summary-row ${row.tone || ''}`}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
        <div className="summary-row total-row">
          <dt>Estimated Total</dt>
          <dd>{formatCurrency(totals.grandTotal)}</dd>
        </div>
      </dl>
      {checkoutError && <p className="checkout-error" role="alert">{checkoutError}</p>}
      <button type="button" className="checkout-submit-btn" disabled={disabled || isCheckingOut} onClick={onCheckout}>
        {isCheckingOut ? 'Preparing Checkout...' : `Checkout • ${formatCurrency(totals.grandTotal)}`}
      </button>
    </footer>
  );
}

export default function ShoppingCartDrawer({ isOpen = true, initialItems = [], initialSavedItems = [], onClose = () => {}, onCheckout = null }) {
  const cart = useShoppingCart({ initialItems, initialSavedItems, onCheckout });
  if (!isOpen) return null;

  return (
    <aside className="shopping-cart-drawer" role="dialog" aria-label="Shopping bag">
      <CartDrawerHeader
        itemCount={cart.totals.itemCount}
        confirmClear={cart.confirmClear}
        onToggleConfirmClear={cart.setConfirmClear}
        onClearCart={cart.clearCart}
        onClose={onClose}
      />
      <FreeShippingBanner
        remaining={cart.totals.remainingForFreeShipping}
        progress={cart.totals.freeShippingProgress}
        unlocked={cart.totals.qualifiesForFreeStandard}
      />
      <div className="cart-drawer-scroll">
        {cart.items.length === 0 ? (
          <div className="empty-cart-box">
            <p>Your bag is currently empty.</p>
            <button type="button" className="continue-btn" onClick={onClose}>Continue shopping</button>
          </div>
        ) : (
          <ul className="cart-items-list">
            {cart.items.map((item) => (
              <CartLineItem
                key={item.id}
                item={item}
                onQuantityChange={cart.updateItemQuantity}
                onToggleGiftWrap={cart.toggleGiftWrap}
                onSaveForLater={cart.saveForLater}
                onRemove={cart.removeItem}
              />
            ))}
          </ul>
        )}
        <SavedItemsSection savedItems={cart.savedItems} onMoveToCart={cart.moveToCart} onRemoveSaved={cart.removeSavedItem} />
        {cart.items.length > 0 && (
          <>
            <PromoCodePanel
              promoInput={cart.promoInput}
              appliedPromo={cart.appliedPromo}
              promoError={cart.promoError}
              onInputChange={cart.setPromoInput}
              onApply={cart.applyPromoCode}
              onRemove={cart.clearPromoCode}
            />
            <ShippingEstimatorPanel
              regionKey={cart.regionKey}
              postalCode={cart.postalCode}
              postalValidation={cart.postalValidation}
              selectedMethodId={cart.shippingMethodId}
              qualifiesForFreeStandard={cart.totals.qualifiesForFreeStandard}
              onRegionChange={cart.setRegionKey}
              onPostalChange={cart.setPostalCode}
              onMethodChange={cart.setShippingMethodId}
            />
            <div className="order-note-box">
              <label htmlFor="cart-order-note">Order or delivery note</label>
              <textarea
                id="cart-order-note"
                value={cart.orderNote}
                maxLength={MAX_NOTE_LENGTH}
                onChange={(e) => cart.setOrderNote(e.target.value)}
                placeholder="Optional delivery instructions or gift message..."
              />
              <span className="note-counter">{cart.orderNote.length}/{MAX_NOTE_LENGTH}</span>
            </div>
          </>
        )}
      </div>
      <CheckoutSummaryPanel
        totals={cart.totals}
        regionKey={cart.regionKey}
        isCheckingOut={cart.isCheckingOut}
        checkoutError={cart.checkoutError}
        disabled={cart.items.length === 0}
        onCheckout={cart.submitCheckout}
      />
    </aside>
  );
}
