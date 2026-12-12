import React from 'react';

const STAR_LEVELS = [5, 4, 3, 2, 1];
const HIGH_VERIFIED_THRESHOLD = 0.75;

function computeStarDistribution(starCounts, totalReviews) {
  const safeTotal = Math.max(totalReviews, 1);
  return STAR_LEVELS.map((stars) => {
    const count = starCounts[stars] || 0;
    return { stars, count, percentage: Math.round((count / safeTotal) * 100) };
  });
}

function VerifiedBuyerSeal({ verifiedRatio }) {
  const isHighConfidence = verifiedRatio >= HIGH_VERIFIED_THRESHOLD;
  return (
    <span className={`verified-seal ${isHighConfidence ? 'seal-emerald' : 'seal-slate'}`}>
      {isHighConfidence ? 'Verified Majority' : 'Verified Reviews'} ({Math.round(verifiedRatio * 100)}%)
    </span>
  );
}

function StarBreakdownRow({ stars, count, percentage, isSelected, onSelect }) {
  return (
    <button
      type="button"
      className={`star-row ${isSelected ? 'star-row-active' : ''}`}
      onClick={() => onSelect(stars)}
      aria-pressed={isSelected}
    >
      <span className="star-label">{stars} stars</span>
      <div className="star-track">
        <div className="star-fill" style={{ width: `${percentage}%` }} />
      </div>
      <span className="star-count">{count}</span>
    </button>
  );
}

export default function ProductRatingSummary({
  averageScore = 0,
  totalReviews = 0,
  starCounts = {},
  verifiedRatio = 0,
  selectedStar = null,
  onSelectStar = () => {},
}) {
  const distribution = computeStarDistribution(starCounts, totalReviews);

  return (
    <section className="rating-summary-card" aria-label="Customer ratings">
      <header className="rating-header">
        <div className="score-block">
          <strong className="score-value">{averageScore.toFixed(1)}</strong>
          <span className="score-scale">/ 5.0</span>
        </div>
        <div className="meta-block">
          <span className="review-total">{totalReviews} reviews</span>
          <VerifiedBuyerSeal verifiedRatio={verifiedRatio} />
        </div>
      </header>
      <div className="star-breakdown-list">
        {distribution.map((row) => (
          <StarBreakdownRow key={row.stars} {...row} isSelected={selectedStar === row.stars} onSelect={onSelectStar} />
        ))}
      </div>
    </section>
  );
}
