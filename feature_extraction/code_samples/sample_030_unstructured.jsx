import React, { useEffect, useState } from 'react';

export default function ShoppingCartDrawer(props) {
  const [items, setItems] = useState(props.initialItems || []);
  const [savedItems, setSavedItems] = useState(props.initialSavedItems || []);
  const [showSaved, setShowSaved] = useState(true);
  const [promoText, setPromoText] = useState('');
  const [activePromo, setActivePromo] = useState(null);
  const [promoErr, setPromoErr] = useState('');
  const [country, setCountry] = useState('US');
  const [postal, setPostal] = useState('');
  const [postalErr, setPostalErr] = useState('');
  const [shipTier, setShipTier] = useState('standard');
  const [note, setNote] = useState('');
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState('');
  const [subtotalVal, setSubtotalVal] = useState(0);
  const [discountVal, setDiscountVal] = useState(0);
  const [giftFeeVal, setGiftFeeVal] = useState(0);
  const [shippingVal, setShippingVal] = useState(0);
  const [taxVal, setTaxVal] = useState(0);
  const [grandVal, setGrandVal] = useState(0);
  const [itemTotalCount, setItemTotalCount] = useState(0);

  useEffect(() => {
    let count = 0;
    let sub = 0;
    let gift = 0;
    for (let i = 0; i < items.length; i++) {
      count += items[i].quantity;
      sub += items[i].price * items[i].quantity;
      if (items[i].giftWrap) {
        gift += 4.5 * items[i].quantity;
      }
    }
    let disc = 0;
    let freeShipCode = false;
    if (activePromo) {
      if (activePromo === 'SAVE15' && sub >= 60) {
        disc = sub * 0.15;
      } else if (activePromo === 'TAKE25' && sub >= 140) {
        disc = Math.min(sub, 25);
      } else if (activePromo === 'MEMBER10') {
        disc = sub * 0.1;
      } else if (activePromo === 'SHIPFREE' && sub >= 35) {
        freeShipCode = true;
      }
    }
    let shipCost = 0;
    if (items.length > 0) {
      if (shipTier === 'standard') {
        shipCost = sub >= 120 || freeShipCode ? 0 : 8.95;
      } else if (shipTier === 'express') {
        shipCost = 18.5;
      } else {
        shipCost = 32.0;
      }
    }
    const rate = country === 'CA' ? 0.13 : country === 'UK' ? 0.2 : country === 'EU' ? 0.19 : 0.0825;
    const taxable = Math.max(0, sub - disc) + gift;
    const tax = taxable * rate;
    setItemTotalCount(count);
    setSubtotalVal(sub);
    setDiscountVal(disc);
    setGiftFeeVal(gift);
    setShippingVal(shipCost);
    setTaxVal(tax);
    setGrandVal(taxable + shipCost + tax);
  }, [items, activePromo, country, shipTier]);

  useEffect(() => {
    const trimmed = postal.trim();
    if (!trimmed) {
      setPostalErr('');
      return;
    }
    if (country === 'US' && !/^\d{5}(-\d{4})?$/.test(trimmed)) {
      setPostalErr('Invalid postal format (expected 5-digit ZIP).');
    } else if (country === 'CA' && !/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(trimmed)) {
      setPostalErr('Invalid postal format (expected A1A 1A1).');
    } else if (country === 'UK' && !/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/.test(trimmed)) {
      setPostalErr('Invalid postal format (expected SW1A 1AA).');
    } else if (country === 'EU' && !/^\d{4,6}$/.test(trimmed)) {
      setPostalErr('Invalid postal format (expected 4-6 digits).');
    } else {
      setPostalErr('');
    }
  }, [country, postal]);

  if (props.isOpen === false) return null;

  const freeStandardUnlocked =
    subtotalVal >= 120 || (activePromo === 'SHIPFREE' && subtotalVal >= 35);
  const progressPct = Math.min(100, Math.round((subtotalVal / 120) * 100));
  const remainingAmt = Math.max(0, 120 - subtotalVal);

  let compareSavingsTotal = 0;
  for (let i = 0; i < items.length; i++) {
    if (items[i].compareAtPrice && items[i].compareAtPrice > items[i].price) {
      compareSavingsTotal += (items[i].compareAtPrice - items[i].price) * items[i].quantity;
    }
  }

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    const code = promoText.trim().toUpperCase();
    if (!code) {
      setPromoErr('Enter a promo code to apply.');
      return;
    }
    if (code === 'SAVE15') {
      if (subtotalVal < 60) {
        setPromoErr('SAVE15 requires a subtotal of at least $60.00.');
        return;
      }
      setActivePromo('SAVE15');
      setPromoErr('');
      setPromoText('');
    } else if (code === 'TAKE25') {
      if (subtotalVal < 140) {
        setPromoErr('TAKE25 requires a subtotal of at least $140.00.');
        return;
      }
      setActivePromo('TAKE25');
      setPromoErr('');
      setPromoText('');
    } else if (code === 'SHIPFREE') {
      if (subtotalVal < 35) {
        setPromoErr('SHIPFREE requires a subtotal of at least $35.00.');
        return;
      }
      setActivePromo('SHIPFREE');
      setPromoErr('');
      setPromoText('');
    } else if (code === 'MEMBER10') {
      setActivePromo('MEMBER10');
      setPromoErr('');
      setPromoText('');
    } else {
      setPromoErr(`Code "${code}" was not recognized.`);
    }
  };

  return (
    <div className="shopping-cart-drawer" role="dialog" aria-label="Shopping bag">
      <div className="cart-drawer-header">
        <div className="cart-title-group">
          <h2 className="cart-title">Your Bag</h2>
          <span className="cart-count-pill">{itemTotalCount} items</span>
        </div>
        <div className="cart-header-actions">
          {itemTotalCount > 0 ? (
            confirmEmpty ? (
              <div className="clear-confirm-group">
                <button
                  type="button"
                  className="confirm-clear-btn"
                  onClick={() => {
                    setItems([]);
                    setActivePromo(null);
                    setConfirmEmpty(false);
                  }}
                >
                  Confirm Empty
                </button>
                <button type="button" className="cancel-clear-btn" onClick={() => setConfirmEmpty(false)}>
                  Cancel
                </button>
              </div>
            ) : (
              <button type="button" className="clear-bag-btn" onClick={() => setConfirmEmpty(true)}>
                Empty Bag
              </button>
            )
          ) : null}
          <button
            type="button"
            className="drawer-close-btn"
            aria-label="Close bag"
            onClick={() => { if (props.onClose) props.onClose(); }}
          >
            ×
          </button>
        </div>
      </div>

      <div className="shipping-progress-banner">
        <p className="shipping-progress-text">
          {freeStandardUnlocked
            ? 'Free standard shipping unlocked for this order.'
            : `Add $${remainingAmt.toFixed(2)} more to unlock free standard shipping.`}
        </p>
        <div className="shipping-progress-track">
          <div className="shipping-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="cart-drawer-scroll">
        {items.length === 0 ? (
          <div className="empty-cart-box">
            <p>Your bag is currently empty.</p>
            <button type="button" className="continue-btn" onClick={() => { if (props.onClose) props.onClose(); }}>
              Continue shopping
            </button>
          </div>
        ) : (
          <ul className="cart-items-list">
            {items.map((item) => {
              const limit = item.maxStock || 99;
              const isMax = item.quantity >= limit;
              return (
                <li key={item.id} className="cart-line-item">
                  <div className="item-thumbnail" aria-hidden="true">
                    {item.sku ? item.sku.slice(0, 2) : 'IT'}
                  </div>
                  <div className="item-details">
                    <div className="item-top-row">
                      <div>
                        <h3 className="item-name">{item.name}</h3>
                        {item.variant ? <p className="item-variant">{item.variant}</p> : null}
                      </div>
                      <div className="item-price-col">
                        <strong className="item-line-price">${(item.price * item.quantity).toFixed(2)}</strong>
                        {item.compareAtPrice && item.compareAtPrice > item.price ? (
                          <span className="item-compare-price">${(item.compareAtPrice * item.quantity).toFixed(2)}</span>
                        ) : null}
                      </div>
                    </div>

                    <div className="item-controls-row">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [];
                            for (let k = 0; k < items.length; k++) {
                              if (items[k].id === item.id) {
                                const q = items[k].quantity - 1;
                                if (q > 0) updated.push({ ...items[k], quantity: q });
                              } else {
                                updated.push(items[k]);
                              }
                            }
                            setItems(updated);
                          }}
                        >
                          -
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={isMax}
                          onClick={() => {
                            const updated = [];
                            for (let k = 0; k < items.length; k++) {
                              if (items[k].id === item.id) {
                                const q = Math.min(limit, items[k].quantity + 1);
                                updated.push({ ...items[k], quantity: q });
                              } else {
                                updated.push(items[k]);
                              }
                            }
                            setItems(updated);
                          }}
                        >
                          +
                        </button>
                      </div>

                      <label className="gift-wrap-toggle">
                        <input
                          type="checkbox"
                          checked={Boolean(item.giftWrap)}
                          onChange={() => {
                            setItems(
                              items.map((x) => (x.id === item.id ? { ...x, giftWrap: !x.giftWrap } : x)),
                            );
                          }}
                        />
                        <span>Gift wrap (+$4.50)</span>
                      </label>
                    </div>

                    {isMax ? <p className="stock-limit-note">Maximum stock reached ({limit} available).</p> : null}

                    <div className="item-links-row">
                      <button
                        type="button"
                        className="text-action-btn"
                        onClick={() => {
                          setItems(items.filter((x) => x.id !== item.id));
                          if (!savedItems.some((s) => s.id === item.id)) {
                            setSavedItems([...savedItems, item]);
                          }
                        }}
                      >
                        Save for later
                      </button>
                      <button
                        type="button"
                        className="text-action-btn danger"
                        onClick={() => setItems(items.filter((x) => x.id !== item.id))}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {savedItems.length > 0 ? (
          <div className="saved-items-section">
            <button type="button" className="saved-toggle-btn" onClick={() => setShowSaved(!showSaved)}>
              Saved for later ({savedItems.length}) {showSaved ? '▾' : '▸'}
            </button>
            {showSaved ? (
              <ul className="saved-items-list">
                {savedItems.map((saved) => (
                  <li key={saved.id} className="saved-item-row">
                    <div>
                      <span className="saved-item-name">{saved.name}</span>
                      <span className="saved-item-price">${Number(saved.price || 0).toFixed(2)}</span>
                    </div>
                    <div className="saved-item-actions">
                      <button
                        type="button"
                        onClick={() => {
                          setSavedItems(savedItems.filter((x) => x.id !== saved.id));
                          setItems([...items, { ...saved, quantity: saved.quantity > 0 ? saved.quantity : 1 }]);
                        }}
                      >
                        Move to bag
                      </button>
                      <button
                        type="button"
                        onClick={() => setSavedItems(savedItems.filter((x) => x.id !== saved.id))}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {items.length > 0 ? (
          <div>
            <div className="promo-panel">
              <form onSubmit={handlePromoSubmit} className="promo-form">
                <input
                  type="text"
                  value={promoText}
                  onChange={(e) => setPromoText(e.target.value)}
                  placeholder="Promo code (e.g. SAVE15)"
                  className="promo-input"
                />
                <button type="submit" className="promo-apply-btn">Apply</button>
              </form>
              {promoErr ? <p className="promo-error" role="alert">{promoErr}</p> : null}
              {activePromo ? (
                <div className="applied-promo-chip">
                  <span>
                    {activePromo === 'SAVE15'
                      ? 'SAVE15 — 15% off orders $60+'
                      : activePromo === 'TAKE25'
                        ? 'TAKE25 — $25 off orders $140+'
                        : activePromo === 'SHIPFREE'
                          ? 'SHIPFREE — Free standard shipping $35+'
                          : 'MEMBER10 — 10% member discount'}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove promo code"
                    onClick={() => { setActivePromo(null); setPromoErr(''); }}
                  >
                    ×
                  </button>
                </div>
              ) : null}
            </div>

            <div className="shipping-estimator-panel">
              <h3 className="panel-heading">Shipping Estimator</h3>
              <div className="estimator-inputs">
                <select value={country} onChange={(e) => setCountry(e.target.value)}>
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="UK">United Kingdom</option>
                  <option value="EU">European Union</option>
                </select>
                <input
                  type="text"
                  value={postal}
                  onChange={(e) => setPostal(e.target.value)}
                  placeholder="Postal / ZIP"
                />
              </div>
              {postalErr ? <p className="estimator-error" role="alert">{postalErr}</p> : null}

              <div className="shipping-methods-list">
                <label className="shipping-method-option">
                  <input
                    type="radio"
                    name="shipping-method"
                    checked={shipTier === 'standard'}
                    onChange={() => setShipTier('standard')}
                  />
                  <span className="method-info">
                    <strong>Standard Ground</strong>
                    <small>4–6 business days</small>
                  </span>
                  <span className="method-cost">{freeStandardUnlocked ? 'FREE' : '$8.95'}</span>
                </label>

                <label className="shipping-method-option">
                  <input
                    type="radio"
                    name="shipping-method"
                    checked={shipTier === 'express'}
                    onChange={() => setShipTier('express')}
                  />
                  <span className="method-info">
                    <strong>Express Air</strong>
                    <small>2–3 business days</small>
                  </span>
                  <span className="method-cost">$18.50</span>
                </label>

                <label className="shipping-method-option">
                  <input
                    type="radio"
                    name="shipping-method"
                    checked={shipTier === 'overnight'}
                    onChange={() => setShipTier('overnight')}
                  />
                  <span className="method-info">
                    <strong>Priority Overnight</strong>
                    <small>Next business day</small>
                  </span>
                  <span className="method-cost">$32.00</span>
                </label>
              </div>
            </div>

            <div className="order-note-box">
              <label htmlFor="cart-order-note">Order or delivery note</label>
              <textarea
                id="cart-order-note"
                value={note}
                maxLength={180}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional delivery instructions or gift message..."
              />
              <span className="note-counter">{note.length}/180</span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="checkout-summary-panel">
        <dl className="summary-lines">
          <div className="summary-row">
            <dt>Subtotal</dt>
            <dd>${subtotalVal.toFixed(2)}</dd>
          </div>
          {compareSavingsTotal > 0 ? (
            <div className="summary-row savings">
              <dt>Item savings</dt>
              <dd>-${compareSavingsTotal.toFixed(2)}</dd>
            </div>
          ) : null}
          {discountVal > 0 ? (
            <div className="summary-row savings">
              <dt>Promo discount</dt>
              <dd>-${discountVal.toFixed(2)}</dd>
            </div>
          ) : null}
          {giftFeeVal > 0 ? (
            <div className="summary-row">
              <dt>Gift wrapping</dt>
              <dd>${giftFeeVal.toFixed(2)}</dd>
            </div>
          ) : null}
          <div className="summary-row">
            <dt>Shipping</dt>
            <dd>{shippingVal === 0 ? 'FREE' : `$${shippingVal.toFixed(2)}`}</dd>
          </div>
          <div className="summary-row">
            <dt>
              Estimated tax (
              {country === 'CA' ? '13.00' : country === 'UK' ? '20.00' : country === 'EU' ? '19.00' : '8.25'}
              %)
            </dt>
            <dd>${taxVal.toFixed(2)}</dd>
          </div>
          <div className="summary-row total-row">
            <dt>Estimated Total</dt>
            <dd>${grandVal.toFixed(2)}</dd>
          </div>
        </dl>
        {submitErr ? <p className="checkout-error" role="alert">{submitErr}</p> : null}
        <button
          type="button"
          className="checkout-submit-btn"
          disabled={items.length === 0 || submitting}
          onClick={async () => {
            if (items.length === 0) return;
            if (postalErr) {
              setSubmitErr('Please fix the postal code before proceeding.');
              return;
            }
            setSubmitErr('');
            setSubmitting(true);
            try {
              if (props.onCheckout) {
                await props.onCheckout({
                  items,
                  appliedPromo: activePromo,
                  shipping: { regionKey: country, postalCode: postal.trim(), methodId: shipTier },
                  orderNote: note.trim(),
                  totals: {
                    itemCount: itemTotalCount,
                    subtotal: subtotalVal,
                    promoDiscount: discountVal,
                    giftWrapTotal: giftFeeVal,
                    shippingCost: shippingVal,
                    estimatedTax: taxVal,
                    grandTotal: grandVal,
                  },
                });
              }
            } catch (err) {
              setSubmitErr(err && err.message ? err.message : 'Checkout could not be started.');
            }
            setSubmitting(false);
          }}
        >
          {submitting ? 'Preparing Checkout...' : `Checkout • $${grandVal.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
}
