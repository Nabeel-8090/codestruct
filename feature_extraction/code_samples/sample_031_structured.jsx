import React from 'react';

const ROLE_STYLES = {
  admin: { backgroundColor: '#ede9fe', color: '#5b21b6', label: 'Admin' },
  editor: { backgroundColor: '#dbeafe', color: '#1e40af', label: 'Editor' },
  viewer: { backgroundColor: '#f3f4f6', color: '#374151', label: 'Viewer' },
};

function getInitials(fullName) {
  if (!fullName) return '?';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function AvatarCircle({ member, size, overlap }) {
  const style = {
    width: `${size}px`,
    height: `${size}px`,
    marginLeft: overlap ? '-8px' : '0',
    borderRadius: '9999px',
    border: '2px solid #ffffff',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: member.accentColor || '#4f46e5',
    color: '#ffffff',
    fontSize: `${Math.round(size * 0.38)}px`,
    fontWeight: 600,
    overflow: 'hidden',
  };

  return (
    <span style={style} title={`${member.name} (${member.role})`}>
      {member.avatarUrl ? <img src={member.avatarUrl} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : getInitials(member.name)}
    </span>
  );
}

function RolePill({ role, count }) {
  const theme = ROLE_STYLES[role] || ROLE_STYLES.viewer;
  return (
    <span style={{ backgroundColor: theme.backgroundColor, color: theme.color, padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 500 }}>
      {theme.label}: {count}
    </span>
  );
}

export function MemberAvatarStack({ members = [], maxVisible = 4, avatarSize = 36 }) {
  const visibleMembers = members.slice(0, maxVisible);
  const overflowCount = Math.max(0, members.length - maxVisible);
  const roleCounts = members.reduce((acc, m) => ({ ...acc, [m.role]: (acc[m.role] || 0) + 1 }), {});

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center' }} aria-label="Team members">
        {visibleMembers.map((member, index) => (
          <AvatarCircle key={member.id} member={member} size={avatarSize} overlap={index > 0} />
        ))}
        {overflowCount > 0 && (
          <span style={{ width: `${avatarSize}px`, height: `${avatarSize}px`, marginLeft: '-8px', borderRadius: '9999px', backgroundColor: '#e5e7eb', color: '#111827', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, border: '2px solid #ffffff' }}>
            +{overflowCount}
          </span>
        )}
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        {Object.entries(roleCounts).map(([role, count]) => (
          <RolePill key={role} role={role} count={count} />
        ))}
      </div>
    </div>
  );
}
