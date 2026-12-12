import React from 'react';

export const NotificationBellTrigger = (props: any) => {
  const countVal =
    typeof props.unreadCount === 'number'
      ? props.unreadCount
      : typeof props.count === 'number'
        ? props.count
        : 0;
  const isOpen = Boolean(props.isPanelOpen || props.open);
  const urgent = Boolean(props.hasUrgentAlert || props.urgent || props.pulse);

  const handlePress = (e: any) => {
    if (props.disabled) {
      return;
    }
    if (props.onTogglePanel) {
      props.onTogglePanel(e);
    } else if (props.onClick) {
      props.onClick(e);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePress}
      className={
        isOpen
          ? urgent
            ? 'bell-btn bell-open bell-urgent'
            : 'bell-btn bell-open'
          : urgent
            ? 'bell-btn bell-urgent'
            : 'bell-btn'
      }
      aria-expanded={isOpen}
      aria-label={
        countVal > 0
          ? countVal > 99
            ? (props.labelPrefix || 'Notifications') + ' (99+ unread)'
            : (props.labelPrefix || 'Notifications') + ' (' + countVal + ' unread)'
          : props.labelPrefix || 'Notifications'
      }
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {countVal > 0 ? (
        <span className="bell-wrap">
          {urgent ? <span className="bell-pulse" /> : null}
          {countVal > (props.maxDisplayCount || 99) ? (
            <span className="bell-pill bell-pill-capped">{(props.maxDisplayCount || 99) + '+'}</span>
          ) : countVal > 9 ? (
            <span className="bell-pill bell-pill-double">{String(countVal)}</span>
          ) : (
            <span className="bell-pill">{String(countVal)}</span>
          )}
        </span>
      ) : null}
    </button>
  );
};
