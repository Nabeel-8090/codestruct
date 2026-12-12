import React, { useState } from 'react';

export default function ProductRatingSummary(props) {
  const [activeTier, setActiveTier] = useState(props.selectedStar || null);
  const total = props.totalReviews ? props.totalReviews : 0;
  const avg = props.averageScore ? props.averageScore : 0;
  const counts = props.starCounts || {};
  const ratio = props.verifiedRatio || 0;

  const handlePick = (tier) => {
    const next = activeTier === tier ? null : tier;
    setActiveTier(next);
    if (props.onSelectStar) {
      props.onSelectStar(next);
    }
  };

  return (
    <div className="rating-summary-card">
      <div className="rating-header">
        <div>
          <span className={avg >= 4.5 ? 'score-high' : avg >= 3.5 ? 'score-mid' : 'score-low'}>
            {avg.toFixed(1)}
          </span>
          <span> / 5.0</span>
        </div>
        <div>
          <span>{total} reviews</span>
          <span className={ratio >= 0.75 ? 'seal-emerald' : ratio >= 0.4 ? 'seal-amber' : 'seal-slate'}>
            {ratio >= 0.75 ? 'Verified Majority' : ratio >= 0.4 ? 'Verified Reviews' : 'Low Verification'} ({Math.round(ratio * 100)}%)
          </span>
        </div>
      </div>
      <div className="star-breakdown-list">
        <button type="button" className={activeTier === 5 ? 'star-row active' : 'star-row'} onClick={() => handlePick(5)}>
          <span>5 stars</span>
          <div className="star-track"><div className="star-fill" style={{ width: `${total > 0 ? Math.round(((counts[5] || 0) / total) * 100) : 0}%` }} /></div>
          <span>{counts[5] || 0}</span>
        </button>
        <button type="button" className={activeTier === 4 ? 'star-row active' : 'star-row'} onClick={() => handlePick(4)}>
          <span>4 stars</span>
          <div className="star-track"><div className="star-fill" style={{ width: `${total > 0 ? Math.round(((counts[4] || 0) / total) * 100) : 0}%` }} /></div>
          <span>{counts[4] || 0}</span>
        </button>
        <button type="button" className={activeTier === 3 ? 'star-row active' : 'star-row'} onClick={() => handlePick(3)}>
          <span>3 stars</span>
          <div className="star-track"><div className="star-fill" style={{ width: `${total > 0 ? Math.round(((counts[3] || 0) / total) * 100) : 0}%` }} /></div>
          <span>{counts[3] || 0}</span>
        </button>
        <button type="button" className={activeTier === 2 ? 'star-row active' : 'star-row'} onClick={() => handlePick(2)}>
          <span>2 stars</span>
          <div className="star-track"><div className="star-fill" style={{ width: `${total > 0 ? Math.round(((counts[2] || 0) / total) * 100) : 0}%` }} /></div>
          <span>{counts[2] || 0}</span>
        </button>
        <button type="button" className={activeTier === 1 ? 'star-row active' : 'star-row'} onClick={() => handlePick(1)}>
          <span>1 stars</span>
          <div className="star-track"><div className="star-fill" style={{ width: `${total > 0 ? Math.round(((counts[1] || 0) / total) * 100) : 0}%` }} /></div>
          <span>{counts[1] || 0}</span>
        </button>
      </div>
    </div>
  );
}
