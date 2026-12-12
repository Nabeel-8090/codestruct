import React, { useEffect, useState } from 'react';

export const ProductDetailConfigurator = (props: any) => {
  const colors: any[] = Array.isArray(props.colors) ? props.colors : [];
  const sizes: any[] = Array.isArray(props.sizes) ? props.sizes : [];
  const variants: any[] = Array.isArray(props.variants) ? props.variants : [];
  const addons: any[] = Array.isArray(props.addons) ? props.addons : [];
  const media: any[] = Array.isArray(props.media) ? props.media : [];
  const cur = props.currency ? props.currency : 'USD';
  const lowLimit = typeof props.lowStockThreshold === 'number' ? props.lowStockThreshold : 5;
  const wrapFee = typeof props.giftWrapFeeCents === 'number' ? props.giftWrapFeeCents : 499;

  const [color, setColor] = useState<any>(colors[0] ? colors[0].key : '');
  const [size, setSize] = useState<any>(sizes[0] ? sizes[0].code : '');
  const [imgIdx, setImgIdx] = useState<number>(0);
  const [zoom, setZoom] = useState<boolean>(false);
  const [qty, setQty] = useState<number>(1);
  const [pickedAddons, setPickedAddons] = useState<string[]>([]);
  const [wrap, setWrap] = useState<boolean>(false);
  const [note, setNote] = useState<string>('');
  const [fitOpen, setFitOpen] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [errMsg, setErrMsg] = useState<string>('');

  const orderedPics: any[] = [];
  for (let i = 0; i < media.length; i++) {
    if (media[i].colorKey === color) orderedPics.push(media[i]);
  }
  for (let i = 0; i < media.length; i++) {
    if (media[i].colorKey !== color) orderedPics.push(media[i]);
  }
  const activePic = orderedPics[imgIdx] ? orderedPics[imgIdx] : orderedPics[0];

  let currentVar: any = null;
  for (let i = 0; i < variants.length; i++) {
    if (variants[i].colorKey === color && variants[i].sizeCode === size) {
      currentVar = variants[i];
      break;
    }
  }
  const avail = currentVar ? Math.max(0, (currentVar.stockCount || 0) - (currentVar.reservedCount || 0)) : 0;

  useEffect(() => {
    setImgIdx(0);
    setStatusMsg('');
    setErrMsg('');
  }, [color]);

  useEffect(() => {
    let found: any = null;
    for (let i = 0; i < variants.length; i++) {
      if (variants[i].colorKey === color && variants[i].sizeCode === size) {
        found = variants[i];
        break;
      }
    }
    const maxUnits = found ? Math.max(0, (found.stockCount || 0) - (found.reservedCount || 0)) : 0;
    if (maxUnits > 0 && qty > maxUnits) {
      setQty(maxUnits);
    }
  }, [color, size, variants, qty]);

  let addonTotal = 0;
  for (let i = 0; i < addons.length; i++) {
    if (pickedAddons.indexOf(addons[i].id) >= 0) {
      addonTotal += addons[i].priceCents || 0;
    }
  }
  const bundleDisc = pickedAddons.length >= 2 ? Math.round(addonTotal * 0.1) : 0;
  const unitCents = currentVar ? currentVar.priceCents || 0 : 0;
  const compareCents = currentVar && currentVar.compareAtCents ? currentVar.compareAtCents : unitCents;
  const itemSub = unitCents * qty;
  const totalCents = itemSub + addonTotal - bundleDisc + (wrap ? wrapFee : 0);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div>
        {activePic ? (
          <div>
            <div
              style={{
                position: 'relative',
                border: '1px solid #e5e7eb',
                overflow: 'hidden',
                padding: '12px',
              }}
            >
              <img
                src={activePic.url}
                alt={activePic.alt}
                style={{
                  width: '100%',
                  transform: zoom ? 'scale(1.35)' : 'scale(1)',
                  transition: 'transform 0.2s',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() =>
                    setImgIdx(orderedPics.length ? (imgIdx - 1 + orderedPics.length) % orderedPics.length : 0)
                  }
                >
                  Prev
                </button>
                <button type="button" onClick={() => setZoom(!zoom)}>
                  {zoom ? 'Reset Zoom' : 'Zoom In'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setImgIdx(orderedPics.length ? (imgIdx + 1) % orderedPics.length : 0)
                  }
                >
                  Next
                </button>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '4px' }}>
                {activePic.angleLabel}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
              {orderedPics.map((pic: any, i: number) => (
                <button
                  key={pic.id || i}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  style={{
                    border: i === imgIdx ? '2px solid #111827' : '1px solid #d1d5db',
                    padding: '2px',
                  }}
                >
                  <img src={pic.url} alt={pic.alt} style={{ width: '56px', height: '56px' }} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>No product imagery available.</div>
        )}
      </div>

      <div>
        <h1 style={{ margin: '0 0 6px 0' }}>{props.title}</h1>
        <p style={{ margin: '0 0 12px 0', color: '#4b5563' }}>{props.subtitle}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <strong style={{ fontSize: '1.4rem' }}>
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(unitCents / 100)}
          </strong>
          {compareCents > unitCents ? (
            <>
              <del style={{ color: '#6b7280' }}>
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(compareCents / 100)}
              </del>
              <span
                style={{
                  background: '#dcfce7',
                  color: '#166534',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                }}
              >
                Save{' '}
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(
                  (compareCents - unitCents) / 100
                )}
              </span>
            </>
          ) : null}
        </div>

        <div style={{ marginBottom: '14px' }}>
          <div style={{ marginBottom: '6px' }}>
            Color:{' '}
            <strong>
              {(colors.find((c: any) => c.key === color) || {}).label || color}
            </strong>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {colors.map((c: any) => {
              let hasStock = false;
              for (let j = 0; j < variants.length; j++) {
                if (
                  variants[j].colorKey === c.key &&
                  Math.max(0, (variants[j].stockCount || 0) - (variants[j].reservedCount || 0)) > 0
                ) {
                  hasStock = true;
                  break;
                }
              }
              return (
                <button
                  key={c.key}
                  type="button"
                  disabled={!hasStock}
                  onClick={() => setColor(c.key)}
                  style={{
                    padding: '6px 10px',
                    border: c.key === color ? '2px solid #111827' : '1px solid #d1d5db',
                    opacity: hasStock ? 1 : 0.45,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: c.hexCode,
                      marginRight: '6px',
                    }}
                  />
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span>Select Size</span>
            <button type="button" onClick={() => setFitOpen(!fitOpen)}>
              {fitOpen ? 'Hide Fit Notes' : 'Fit Notes'}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {sizes.map((s: any) => {
              let v: any = null;
              for (let j = 0; j < variants.length; j++) {
                if (variants[j].colorKey === color && variants[j].sizeCode === s.code) {
                  v = variants[j];
                  break;
                }
              }
              const left = v ? Math.max(0, (v.stockCount || 0) - (v.reservedCount || 0)) : 0;
              return (
                <button
                  key={s.code}
                  type="button"
                  disabled={left <= 0}
                  onClick={() => setSize(s.code)}
                  style={{
                    padding: '8px',
                    border: s.code === size ? '2px solid #111827' : '1px solid #d1d5db',
                    backgroundColor:
                      left <= 0 ? '#f3f4f6' : left <= lowLimit ? '#fffbeb' : '#ffffff',
                  }}
                >
                  <div>{s.label}</div>
                  <small>
                    {left <= 0 ? 'Sold Out' : left <= lowLimit ? `${left} left` : 'In Stock'}
                  </small>
                </button>
              );
            })}
          </div>
          {fitOpen ? (
            <ul style={{ marginTop: '8px', fontSize: '0.85rem' }}>
              {sizes.map((s: any) =>
                s.fitNote ? (
                  <li key={s.code}>
                    <strong>{s.label}:</strong> {s.fitNote}
                  </li>
                ) : null
              )}
            </ul>
          ) : null}
        </div>

        <div
          role="status"
          style={{
            padding: '8px 12px',
            marginBottom: '14px',
            borderRadius: '4px',
            backgroundColor: !currentVar
              ? '#f3f4f6'
              : avail <= 0
              ? '#fef2f2'
              : avail <= lowLimit
              ? '#fffbeb'
              : '#ecfdf5',
          }}
        >
          {!currentVar ? (
            <span>Select a valid color and size combination.</span>
          ) : avail <= 0 ? (
            <span>Currently out of stock for SKU {currentVar.sku}.</span>
          ) : avail <= lowLimit ? (
            <span>
              Low stock: only {avail} units left (SKU {currentVar.sku}). Ships in{' '}
              {currentVar.estimatedShipDays} day(s).
            </span>
          ) : (
            <span>
              In stock ({avail} available, SKU {currentVar.sku}) — dispatches within{' '}
              {currentVar.estimatedShipDays} business day(s).
            </span>
          )}
        </div>

        {addons.length > 0 ? (
          <div style={{ marginBottom: '14px', border: '1px solid #e5e7eb', padding: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <strong>Complete Your Setup</strong>
              <small>
                {pickedAddons.length >= 2
                  ? '10% bundle discount unlocked on add-ons!'
                  : `Select ${2 - pickedAddons.length} more add-on(s) to save 10% on accessories.`}
              </small>
            </div>
            {addons.map((ad: any) => {
              const checked = pickedAddons.indexOf(ad.id) >= 0;
              return (
                <label
                  key={ad.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '6px 0',
                    opacity: (ad.stockCount || 0) <= 0 ? 0.5 : 1,
                  }}
                >
                  <span>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={(ad.stockCount || 0) <= 0}
                      onChange={() => {
                        if (checked) {
                          setPickedAddons(pickedAddons.filter((x: string) => x !== ad.id));
                        } else {
                          setPickedAddons([...pickedAddons, ad.id]);
                        }
                      }}
                    />{' '}
                    <strong>{ad.title}</strong> — <small>{ad.subtitle}</small>
                  </span>
                  <span>
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(
                      (ad.priceCents || 0) / 100
                    )}
                    {ad.originalCents && ad.originalCents > ad.priceCents ? (
                      <del style={{ marginLeft: '6px', color: '#6b7280' }}>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(
                          ad.originalCents / 100
                        )}
                      </del>
                    ) : null}
                  </span>
                </label>
              );
            })}
          </div>
        ) : null}

        <div style={{ marginBottom: '14px' }}>
          <label>
            <input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} /> Add gift
            wrap (+
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(wrapFee / 100)})
          </label>
          {wrap ? (
            <textarea
              maxLength={120}
              placeholder="Optional gift note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{ display: 'block', width: '100%', marginTop: '6px' }}
            />
          ) : null}
        </div>

        <div style={{ borderTop: '1px solid #d1d5db', paddingTop: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <button
              type="button"
              disabled={qty <= 1}
              onClick={() => setQty(qty > 1 ? qty - 1 : 1)}
            >
              -
            </button>
            <span>{qty}</span>
            <button
              type="button"
              disabled={qty >= avail}
              onClick={() => setQty(qty < avail ? qty + 1 : avail)}
            >
              +
            </button>
            <div style={{ marginLeft: 'auto', textAlign: 'right', fontSize: '0.9rem' }}>
              <div>
                Items:{' '}
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(
                  itemSub / 100
                )}
              </div>
              {addonTotal > 0 ? (
                <div>
                  Add-ons:{' '}
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(
                    addonTotal / 100
                  )}
                </div>
              ) : null}
              {bundleDisc > 0 ? (
                <div>
                  Bundle Savings: -
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(
                    bundleDisc / 100
                  )}
                </div>
              ) : null}
              <strong>
                Total:{' '}
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(
                  totalCents / 100
                )}
              </strong>
            </div>
          </div>

          <button
            type="button"
            disabled={!currentVar || avail <= 0 || busy}
            style={{ width: '100%', padding: '10px', fontWeight: 700 }}
            onClick={async () => {
              if (!currentVar || avail <= 0 || busy || !props.onDispatchToCart) return;
              setBusy(true);
              setStatusMsg('');
              setErrMsg('');
              try {
                await props.onDispatchToCart({
                  productId: props.productId,
                  variantSku: currentVar.sku,
                  colorKey: color,
                  sizeCode: size,
                  quantity: qty,
                  addonIds: pickedAddons,
                  giftWrap: wrap,
                  giftMessage: wrap ? note.trim() : '',
                  grandTotalCents: totalCents,
                });
                setStatusMsg(`Added ${qty} x ${currentVar.sku} to cart.`);
              } catch (e: any) {
                setErrMsg(e && e.message ? e.message : 'Unable to add item to cart.');
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy
              ? 'Adding to Cart...'
              : avail <= 0
              ? 'Out of Stock'
              : `Add to Cart — ${new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: cur,
                }).format(totalCents / 100)}`}
          </button>

          {statusMsg ? <p role="status">{statusMsg}</p> : null}
          {errMsg ? <p role="alert">{errMsg}</p> : null}
        </div>
      </div>
    </div>
  );
};
