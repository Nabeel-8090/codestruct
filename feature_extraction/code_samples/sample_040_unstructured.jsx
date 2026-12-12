import React, { useState } from 'react';

export function TeamManagementConsole(props) {
  const defaultMatrix = {
    owner: [
      'workspace.read', 'workspace.update', 'workspace.audit',
      'members.read', 'members.invite', 'members.manage',
      'content.read', 'content.write', 'content.publish',
      'billing.read', 'billing.manage', 'security.sso',
    ],
    admin: [
      'workspace.read', 'workspace.update', 'workspace.audit',
      'members.read', 'members.invite', 'members.manage',
      'content.read', 'content.write', 'content.publish',
      'billing.read', 'security.sso',
    ],
    editor: ['workspace.read', 'members.read', 'content.read', 'content.write', 'content.publish'],
    billing: ['workspace.read', 'members.read', 'billing.read', 'billing.manage'],
    viewer: ['workspace.read', 'members.read', 'content.read'],
  };

  const [members, setMembers] = useState(
    props.initialMembers || [
      { id: 'u-1', name: 'Elena Rostova', email: 'elena@acme.io', role: 'owner', status: 'active', department: 'Executive', lastActiveAt: '2026-12-12T10:15:00Z' },
      { id: 'u-2', name: 'Marcus Chen', email: 'marcus@acme.io', role: 'admin', status: 'active', department: 'Platform', lastActiveAt: '2026-12-12T09:42:00Z' },
      { id: 'u-3', name: 'Priya Nair', email: 'priya@acme.io', role: 'editor', status: 'active', department: 'Product', lastActiveAt: '2026-12-11T17:20:00Z' },
      { id: 'u-4', name: 'Jonas Weber', email: 'jonas@acme.io', role: 'billing', status: 'pending', department: 'Finance', lastActiveAt: null },
      { id: 'u-5', name: 'Hannah Brooks', email: 'hannah@acme.io', role: 'viewer', status: 'suspended', department: 'Operations', lastActiveAt: '2026-11-28T14:05:00Z' },
    ]
  );
  const [tab, setTab] = useState('directory');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [inviteVisible, setInviteVisible] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invDept, setInvDept] = useState('');
  const [invRole, setInvRole] = useState('editor');
  const [invErr, setInvErr] = useState('');
  const [invBusy, setInvBusy] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [bannerText, setBannerText] = useState('');
  const [activeRole, setActiveRole] = useState('admin');
  const [matrix, setMatrix] = useState(props.initialPermissions || defaultMatrix);
  const [savedMatrixSnap, setSavedMatrixSnap] = useState(JSON.stringify(props.initialPermissions || defaultMatrix));
  const [savingMatrix, setSavingMatrix] = useState(false);

  const selfId = props.currentUserId || 'u-1';

  let activeTotal = 0;
  let pendingTotal = 0;
  let suspendedTotal = 0;
  for (let i = 0; i < members.length; i += 1) {
    if (members[i].status === 'active') activeTotal += 1;
    else if (members[i].status === 'pending') pendingTotal += 1;
    else if (members[i].status === 'suspended') suspendedTotal += 1;
  }

  const filtered = [];
  const q = search.trim().toLowerCase();
  for (let i = 0; i < members.length; i += 1) {
    const m = members[i];
    const matchText =
      q === '' ||
      m.name.toLowerCase().indexOf(q) !== -1 ||
      m.email.toLowerCase().indexOf(q) !== -1 ||
      (m.department || '').toLowerCase().indexOf(q) !== -1;
    const matchRole = roleFilter === 'all' || m.role === roleFilter;
    const matchStatus = statusFilter === 'all' || m.status === statusFilter;
    if (matchText && matchRole && matchStatus) filtered.push(m);
  }

  filtered.sort((a, b) => {
    const mult = sortOrder === 'desc' ? -1 : 1;
    if (sortField === 'role') {
      const rA = a.role === 'owner' ? 4 : a.role === 'admin' ? 3 : a.role === 'editor' ? 2 : a.role === 'billing' ? 1 : 0;
      const rB = b.role === 'owner' ? 4 : b.role === 'admin' ? 3 : b.role === 'editor' ? 2 : b.role === 'billing' ? 1 : 0;
      return (rA - rB) * mult;
    }
    if (sortField === 'status') return a.status.localeCompare(b.status) * mult;
    return a.name.localeCompare(b.name) * mult;
  });

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = invName.trim();
    const trimmedEmail = invEmail.trim().toLowerCase();
    if (!trimmedName) {
      setInvErr('Full name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setInvErr('Enter a valid email address.');
      return;
    }
    for (let i = 0; i < members.length; i += 1) {
      if (members[i].email.toLowerCase() === trimmedEmail) {
        setInvErr('A member with this email already exists.');
        return;
      }
    }
    setInvBusy(true);
    setInvErr('');
    const created = {
      id: `u-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      role: invRole,
      status: 'pending',
      department: invDept.trim() || 'General',
      lastActiveAt: null,
    };
    try {
      if (props.onInviteMember) await props.onInviteMember(created);
      setMembers((prev) => [created, ...prev]);
      setBannerText(`Invitation sent to ${created.email}`);
      setInvName('');
      setInvEmail('');
      setInvDept('');
      setInvRole('editor');
      setInviteVisible(false);
    } catch (err) {
      setInvErr(err && err.message ? err.message : 'Failed to send invitation.');
    } finally {
      setInvBusy(false);
    }
  };

  const togglePerm = (permId) => {
    if (activeRole === 'owner') return;
    setMatrix((prev) => {
      const list = prev[activeRole] || [];
      const has = list.indexOf(permId) !== -1;
      const nextList = has ? list.filter((x) => x !== permId) : [...list, permId];
      return { ...prev, [activeRole]: nextList };
    });
  };

  const togglePermList = (permIds) => {
    if (activeRole === 'owner') return;
    setMatrix((prev) => {
      const current = prev[activeRole] || [];
      let allIn = true;
      for (let i = 0; i < permIds.length; i += 1) {
        if (current.indexOf(permIds[i]) === -1) allIn = false;
      }
      let next = current.slice();
      if (allIn) {
        next = next.filter((id) => permIds.indexOf(id) === -1);
      } else {
        for (let i = 0; i < permIds.length; i += 1) {
          if (next.indexOf(permIds[i]) === -1) next.push(permIds[i]);
        }
      }
      return { ...prev, [activeRole]: next };
    });
  };

  const matrixDirty = JSON.stringify(matrix) !== savedMatrixSnap;

  const saveMatrix = async () => {
    setSavingMatrix(true);
    try {
      if (props.onSavePermissions) await props.onSavePermissions(matrix);
      setSavedMatrixSnap(JSON.stringify(matrix));
      setBannerText('Role permissions updated');
    } finally {
      setSavingMatrix(false);
    }
  };

  const currentPerms = matrix[activeRole] || [];

  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h1 style={{ margin: '0 0 4px 0', fontSize: '22px' }}>Team &amp; Access Control</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '13px' }}>Manage workspace members, pending invitations, and role permissions.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setTab('directory')}
            style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: tab === 'directory' ? '#1e293b' : '#ffffff', color: tab === 'directory' ? '#ffffff' : '#1e293b' }}
          >
            Directory ({members.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('permissions')}
            style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: tab === 'permissions' ? '#1e293b' : '#ffffff', color: tab === 'permissions' ? '#ffffff' : '#1e293b' }}
          >
            Role Permissions
          </button>
        </div>
      </div>

      {bannerText && (
        <div style={{ marginBottom: '14px', padding: '10px 14px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
          <span>{bannerText}</span>
          <button type="button" onClick={() => setBannerText('')}>Dismiss</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '18px' }}>
        <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Total Members</div>
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{members.length}</div>
        </div>
        <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Active</div>
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{activeTotal}</div>
        </div>
        <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Pending Invites</div>
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{pendingTotal}</div>
        </div>
        <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: '#64748b' }}>Suspended</div>
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{suspendedTotal}</div>
        </div>
      </div>

      {tab === 'directory' ? (
        <div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
            <input
              type="search"
              placeholder="Search by name, email, or department"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: '220px', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: '6px' }}
            />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">All Roles</option>
              <option value="owner">Owner</option>
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="billing">Billing</option>
              <option value="viewer">Viewer</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
            <select value={sortField} onChange={(e) => setSortField(e.target.value)}>
              <option value="name">Sort: Name</option>
              <option value="role">Sort: Role</option>
              <option value="status">Sort: Status</option>
            </select>
            <button type="button" onClick={() => setSortOrder((p) => (p === 'asc' ? 'desc' : 'asc'))}>
              {sortOrder === 'asc' ? 'Asc' : 'Desc'}
            </button>
            <button type="button" onClick={() => setInviteVisible(true)} style={{ padding: '7px 14px', background: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '6px' }}>
              Invite Member
            </button>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #e2e8f0' }}>
            <thead>
              <tr style={{ background: '#f8fafc', textAlign: 'left', fontSize: '12px', color: '#475569' }}>
                <th style={{ padding: '10px 12px' }}>Member</th>
                <th style={{ padding: '10px 12px' }}>Department</th>
                <th style={{ padding: '10px 12px' }}>Role</th>
                <th style={{ padding: '10px 12px' }}>Status</th>
                <th style={{ padding: '10px 12px' }}>Last Active</th>
                <th style={{ padding: '10px 12px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                    No team members match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} style={{ borderTop: '1px solid #f1f5f9', fontSize: '13px' }}>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ width: '30px', height: '30px', borderRadius: '999px', background: '#e2e8f0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px' }}>
                          {m.name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase()}
                        </span>
                        <div>
                          <div style={{ fontWeight: 600 }}>{m.name} {m.id === selfId ? '(You)' : ''}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{m.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>{m.department || 'General'}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <select
                        value={m.role}
                        disabled={m.role === 'owner' || m.id === selfId}
                        onChange={(e) => {
                          const nextRole = e.target.value;
                          setMembers((prev) => prev.map((x) => (x.id === m.id ? { ...x, role: nextRole } : x)));
                          setBannerText('Member role updated');
                        }}
                      >
                        <option value="owner">Owner</option>
                        <option value="admin">Admin</option>
                        <option value="editor">Editor</option>
                        <option value="billing">Billing</option>
                        <option value="viewer">Viewer</option>
                      </select>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: 600,
                          background: m.status === 'active' ? '#dcfce7' : m.status === 'pending' ? '#fef3c7' : '#fee2e2',
                          color: m.status === 'active' ? '#166534' : m.status === 'pending' ? '#92400e' : '#991b1b',
                        }}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: '#64748b' }}>
                      {m.lastActiveAt ? new Date(m.lastActiveAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Never'}
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {m.status === 'pending' ? (
                          <button type="button" onClick={() => setBannerText(`Invitation resent to ${m.email}`)}>Resend</button>
                        ) : (
                          <button
                            type="button"
                            disabled={m.role === 'owner' || m.id === selfId}
                            onClick={() =>
                              setMembers((prev) =>
                                prev.map((x) => (x.id === m.id ? { ...x, status: x.status === 'suspended' ? 'active' : 'suspended' } : x))
                              )
                            }
                          >
                            {m.status === 'suspended' ? 'Restore' : 'Suspend'}
                          </button>
                        )}
                        <button type="button" disabled={m.role === 'owner' || m.id === selfId} onClick={() => setRemoveTarget(m)}>
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button type="button" onClick={() => setActiveRole('owner')} style={{ textAlign: 'left', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: activeRole === 'owner' ? '#eff6ff' : '#ffffff' }}>
              <div><strong>Owner</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>{(matrix.owner || []).length} perms</div>
            </button>
            <button type="button" onClick={() => setActiveRole('admin')} style={{ textAlign: 'left', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: activeRole === 'admin' ? '#eff6ff' : '#ffffff' }}>
              <div><strong>Admin</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>{(matrix.admin || []).length} perms</div>
            </button>
            <button type="button" onClick={() => setActiveRole('editor')} style={{ textAlign: 'left', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: activeRole === 'editor' ? '#eff6ff' : '#ffffff' }}>
              <div><strong>Editor</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>{(matrix.editor || []).length} perms</div>
            </button>
            <button type="button" onClick={() => setActiveRole('billing')} style={{ textAlign: 'left', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: activeRole === 'billing' ? '#eff6ff' : '#ffffff' }}>
              <div><strong>Billing</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>{(matrix.billing || []).length} perms</div>
            </button>
            <button type="button" onClick={() => setActiveRole('viewer')} style={{ textAlign: 'left', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: activeRole === 'viewer' ? '#eff6ff' : '#ffffff' }}>
              <div><strong>Viewer</strong></div><div style={{ fontSize: '12px', color: '#64748b' }}>{(matrix.viewer || []).length} perms</div>
            </button>
          </div>

          <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: '0 0 4px 0', textTransform: 'capitalize' }}>{activeRole} Permissions</h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                  {activeRole === 'owner' ? 'Full workspace control including billing and security.' : activeRole === 'admin' ? 'Manage members, roles, and project configurations.' : activeRole === 'editor' ? 'Create, edit, and publish workspace content.' : activeRole === 'billing' ? 'Manage invoices, payment methods, and plans.' : 'Read-only access to shared projects and reports.'}
                </p>
              </div>
              {activeRole !== 'owner' && (
                <button type="button" onClick={() => setMatrix((p) => ({ ...p, [activeRole]: [...defaultMatrix[activeRole]] }))}>
                  Reset Role Defaults
                </button>
              )}
            </div>

            {activeRole === 'owner' && (
              <p style={{ padding: '8px 12px', background: '#f1f5f9', borderRadius: '6px', fontSize: '12px' }}>
                Owner permissions are locked and include full workspace access.
              </p>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ border: '1px solid #f1f5f9', borderRadius: '6px', padding: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Workspace &amp; Settings</strong>
                  <button type="button" disabled={activeRole === 'owner'} onClick={() => togglePermList(['workspace.read', 'workspace.update', 'workspace.audit'])}>Toggle Group</button>
                </div>
                <label style={{ display: 'block', marginBottom: '6px' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('workspace.read') !== -1} onChange={() => togglePerm('workspace.read')} /> View workspace settings</label>
                <label style={{ display: 'block', marginBottom: '6px' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('workspace.update') !== -1} onChange={() => togglePerm('workspace.update')} /> Edit workspace settings</label>
                <label style={{ display: 'block' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('workspace.audit') !== -1} onChange={() => togglePerm('workspace.audit')} /> View audit log</label>
              </div>

              <div style={{ border: '1px solid #f1f5f9', borderRadius: '6px', padding: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Team &amp; Access</strong>
                  <button type="button" disabled={activeRole === 'owner'} onClick={() => togglePermList(['members.read', 'members.invite', 'members.manage'])}>Toggle Group</button>
                </div>
                <label style={{ display: 'block', marginBottom: '6px' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('members.read') !== -1} onChange={() => togglePerm('members.read')} /> View member directory</label>
                <label style={{ display: 'block', marginBottom: '6px' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('members.invite') !== -1} onChange={() => togglePerm('members.invite')} /> Invite new members</label>
                <label style={{ display: 'block' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('members.manage') !== -1} onChange={() => togglePerm('members.manage')} /> Modify or remove members</label>
              </div>

              <div style={{ border: '1px solid #f1f5f9', borderRadius: '6px', padding: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Projects &amp; Content</strong>
                  <button type="button" disabled={activeRole === 'owner'} onClick={() => togglePermList(['content.read', 'content.write', 'content.publish'])}>Toggle Group</button>
                </div>
                <label style={{ display: 'block', marginBottom: '6px' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('content.read') !== -1} onChange={() => togglePerm('content.read')} /> View projects</label>
                <label style={{ display: 'block', marginBottom: '6px' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('content.write') !== -1} onChange={() => togglePerm('content.write')} /> Edit projects</label>
                <label style={{ display: 'block' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('content.publish') !== -1} onChange={() => togglePerm('content.publish')} /> Publish releases</label>
              </div>

              <div style={{ border: '1px solid #f1f5f9', borderRadius: '6px', padding: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Billing &amp; Security</strong>
                  <button type="button" disabled={activeRole === 'owner'} onClick={() => togglePermList(['billing.read', 'billing.manage', 'security.sso'])}>Toggle Group</button>
                </div>
                <label style={{ display: 'block', marginBottom: '6px' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('billing.read') !== -1} onChange={() => togglePerm('billing.read')} /> View invoices</label>
                <label style={{ display: 'block', marginBottom: '6px' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('billing.manage') !== -1} onChange={() => togglePerm('billing.manage')} /> Manage subscription</label>
                <label style={{ display: 'block' }}><input type="checkbox" disabled={activeRole === 'owner'} checked={currentPerms.indexOf('security.sso') !== -1} onChange={() => togglePerm('security.sso')} /> Configure SSO &amp; MFA</label>
              </div>
            </div>

            {matrixDirty && (
              <div style={{ marginTop: '14px', padding: '10px 14px', background: '#fef3c7', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px' }}>Unsaved permission policy updates</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => setMatrix(JSON.parse(savedMatrixSnap))} disabled={savingMatrix}>Discard</button>
                  <button type="button" onClick={saveMatrix} disabled={savingMatrix}>{savingMatrix ? 'Saving...' : 'Save Policy'}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {inviteVisible && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <form onSubmit={handleInviteSubmit} style={{ background: '#ffffff', padding: '20px', borderRadius: '8px', width: '360px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ margin: 0 }}>Invite Team Member</h3>
            {invErr && <div style={{ color: '#dc2626', fontSize: '12px' }}>{invErr}</div>}
            <label style={{ fontSize: '13px' }}>Full Name <input type="text" value={invName} onChange={(e) => setInvName(e.target.value)} style={{ width: '100%', padding: '6px', marginTop: '4px' }} /></label>
            <label style={{ fontSize: '13px' }}>Work Email <input type="email" value={invEmail} onChange={(e) => setInvEmail(e.target.value)} style={{ width: '100%', padding: '6px', marginTop: '4px' }} /></label>
            <label style={{ fontSize: '13px' }}>Department <input type="text" value={invDept} onChange={(e) => setInvDept(e.target.value)} style={{ width: '100%', padding: '6px', marginTop: '4px' }} /></label>
            <label style={{ fontSize: '13px' }}>
              Assigned Role
              <select value={invRole} onChange={(e) => setInvRole(e.target.value)} style={{ width: '100%', padding: '6px', marginTop: '4px' }}>
                <option value="admin">Admin</option>
                <option value="editor">Editor</option>
                <option value="billing">Billing</option>
                <option value="viewer">Viewer</option>
              </select>
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
              <button type="button" onClick={() => setInviteVisible(false)} disabled={invBusy}>Cancel</button>
              <button type="submit" disabled={invBusy}>{invBusy ? 'Sending...' : 'Send Invite'}</button>
            </div>
          </form>
        </div>
      )}

      {removeTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', padding: '20px', borderRadius: '8px', width: '360px' }}>
            <h3 style={{ margin: '0 0 8px 0' }}>Remove Team Member</h3>
            <p style={{ fontSize: '13px', margin: '0 0 14px 0' }}>Remove <strong>{removeTarget.name}</strong> ({removeTarget.email}) from this workspace?</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setRemoveTarget(null)}>Cancel</button>
              <button
                type="button"
                onClick={() => {
                  setMembers((prev) => prev.filter((x) => x.id !== removeTarget.id));
                  setBannerText(`Removed ${removeTarget.name} from the team`);
                  setRemoveTarget(null);
                }}
              >
                Confirm Removal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
