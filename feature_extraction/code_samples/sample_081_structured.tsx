import React from 'react';

export interface NotificationBellProps {
  unreadCount: number;
  maxDisplayCount?: number;
  hasUrgentAlert?: boolean;
  isPanelOpen?: boolean;
  onTogglePanel: () => void;
  labelPrefix?: string;
}

export function formatUnreadCount(count: number, cap: number): string {
  if (count <= 0) {
    return '';
  }
  return count > cap ? `${cap}+` : String(count);
}

interface UnreadIndicatorProps {
  label: string;
  showPulse: boolean;
}

const UnreadIndicator: React.FC<UnreadIndicatorProps> = ({ label, showPulse }) => (
  <span className="bell-counter-wrap">
    {showPulse && <span className="bell-pulse-ring" aria-hidden="true" />}
    <span className="bell-counter-pill">{label}</span>
  </span>
);

const BellIcon: React.FC = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

export const NotificationBellTrigger: React.FC<NotificationBellProps> = ({
  unreadCount,
  maxDisplayCount = 99,
  hasUrgentAlert = false,
  isPanelOpen = false,
  onTogglePanel,
  labelPrefix = 'Notifications',
}) => {
  const safeCount = Math.max(0, Math.floor(unreadCount));
  const formattedCount = formatUnreadCount(safeCount, maxDisplayCount);
  const ariaLabel = safeCount > 0 ? `${labelPrefix} (${safeCount} unread)` : labelPrefix;

  return (
    <button
      type="button"
      className={isPanelOpen ? 'bell-trigger bell-trigger-active' : 'bell-trigger'}
      aria-label={ariaLabel}
      aria-expanded={isPanelOpen}
      onClick={onTogglePanel}
    >
      <BellIcon />
      {formattedCount !== '' && (
        <UnreadIndicator label={formattedCount} showPulse={hasUrgentAlert} />
      )}
    </button>
  );
};
