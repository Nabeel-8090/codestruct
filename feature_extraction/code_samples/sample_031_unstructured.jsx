import React from 'react';

export function MemberAvatarStack(props) {
  const list = props.members || [];
  const cap = props.maxVisible !== undefined ? props.maxVisible : 4;
  const sz = props.avatarSize !== undefined ? props.avatarSize : 36;
  let adminTotal = 0;
  let editorTotal = 0;
  let viewerTotal = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (list[i].role === 'admin') adminTotal += 1;
    else if (list[i].role === 'editor') editorTotal += 1;
    else viewerTotal += 1;
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {list.slice(0, cap).map((u, idx) => (
          <span
            key={u.id || idx}
            title={u.name ? `${u.name} (${u.role || 'viewer'})` : 'Member'}
            style={{
              width: `${sz}px`,
              height: `${sz}px`,
              marginLeft: idx === 0 ? '0px' : '-8px',
              borderRadius: '9999px',
              border: '2px solid #ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: u.accentColor ? u.accentColor : u.role === 'admin' ? '#7c3aed' : u.role === 'editor' ? '#2563eb' : '#4b5563',
              color: '#ffffff',
              fontSize: `${Math.round(sz * 0.38)}px`,
              fontWeight: 600,
              overflow: 'hidden',
            }}
          >
            {u.avatarUrl ? (
              <img src={u.avatarUrl} alt={u.name || 'User'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : u.name ? (
              u.name.trim().split(/\s+/).length > 1 ? (
                `${u.name.trim().split(/\s+/)[0][0]}${u.name.trim().split(/\s+/)[u.name.trim().split(/\s+/).length - 1][0]}`.toUpperCase()
              ) : (
                u.name.trim().slice(0, 2).toUpperCase()
              )
            ) : (
              '?'
            )}
          </span>
        ))}
        {list.length > cap ? (
          <span style={{ width: `${sz}px`, height: `${sz}px`, marginLeft: '-8px', borderRadius: '9999px', backgroundColor: '#e5e7eb', color: '#111827', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, border: '2px solid #ffffff' }}>
            +{list.length - cap}
          </span>
        ) : null}
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        {adminTotal > 0 ? <span style={{ backgroundColor: '#ede9fe', color: '#5b21b6', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 500 }}>Admin: {adminTotal}</span> : null}
        {editorTotal > 0 ? <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 500 }}>Editor: {editorTotal}</span> : null}
        {viewerTotal > 0 ? <span style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 500 }}>Viewer: {viewerTotal}</span> : null}
      </div>
    </div>
  );
}
