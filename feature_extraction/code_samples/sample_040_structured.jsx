import React, { useState, useMemo, useCallback } from 'react';

const ROLES = [
  { id: 'owner', label: 'Owner', rank: 4, description: 'Full workspace control including billing and security.' },
  { id: 'admin', label: 'Admin', rank: 3, description: 'Manage members, roles, and project configurations.' },
  { id: 'editor', label: 'Editor', rank: 2, description: 'Create, edit, and publish workspace content.' },
  { id: 'billing', label: 'Billing', rank: 1, description: 'Manage invoices, payment methods, and plans.' },
  { id: 'viewer', label: 'Viewer', rank: 0, description: 'Read-only access to shared projects and reports.' },
];

const PERMISSION_GROUPS = [
  {
    id: 'workspace',
    label: 'Workspace & Settings',
    items: [
      { id: 'workspace.read', label: 'View workspace settings', description: 'Inspect general profile and domain settings' },
      { id: 'workspace.update', label: 'Edit workspace settings', description: 'Modify workspace name, timezone, and defaults' },
      { id: 'workspace.audit', label: 'View audit log', description: 'Inspect chronological activity and access trails' },
    ],
  },
  {
    id: 'members',
    label: 'Team & Access',
    items: [
      { id: 'members.read', label: 'View member directory', description: 'Browse team profiles and assigned roles' },
      { id: 'members.invite', label: 'Invite new members', description: 'Send email invitations and assign initial roles' },
      { id: 'members.manage', label: 'Modify or remove members', description: 'Change roles, suspend, or remove team accounts' },
    ],
  },
  {
    id: 'content',
    label: 'Projects & Content',
    items: [
      { id: 'content.read', label: 'View projects', description: 'Open shared dashboards, datasets, and documents' },
      { id: 'content.write', label: 'Edit projects', description: 'Create drafts, upload assets, and modify records' },
      { id: 'content.publish', label: 'Publish releases', description: 'Promote drafts and trigger production exports' },
    ],
  },
  {
    id: 'billing',
    label: 'Billing & Security',
    items: [
      { id: 'billing.read', label: 'View invoices', description: 'Download receipts and monitor seat usage' },
      { id: 'billing.manage', label: 'Manage subscription', description: 'Update payment cards and change plan tiers' },
      { id: 'security.sso', label: 'Configure SSO & MFA', description: 'Enforce SAML providers and session policies' },
    ],
  },
];

const ALL_PERMISSION_IDS = PERMISSION_GROUPS.flatMap((group) => group.items.map((item) => item.id));

const DEFAULT_ROLE_MATRIX = {
  owner: [...ALL_PERMISSION_IDS],
  admin: ALL_PERMISSION_IDS.filter((id) => id !== 'billing.manage'),
  editor: ['workspace.read', 'members.read', 'content.read', 'content.write', 'content.publish'],
  billing: ['workspace.read', 'members.read', 'billing.read', 'billing.manage'],
  viewer: ['workspace.read', 'members.read', 'content.read'],
};

const SEED_MEMBERS = [
  { id: 'u-1', name: 'Elena Rostova', email: 'elena@acme.io', role: 'owner', status: 'active', department: 'Executive', lastActiveAt: '2026-12-12T10:15:00Z' },
  { id: 'u-2', name: 'Marcus Chen', email: 'marcus@acme.io', role: 'admin', status: 'active', department: 'Platform', lastActiveAt: '2026-12-12T09:42:00Z' },
  { id: 'u-3', name: 'Priya Nair', email: 'priya@acme.io', role: 'editor', status: 'active', department: 'Product', lastActiveAt: '2026-12-11T17:20:00Z' },
  { id: 'u-4', name: 'Jonas Weber', email: 'jonas@acme.io', role: 'billing', status: 'pending', department: 'Finance', lastActiveAt: null },
  { id: 'u-5', name: 'Hannah Brooks', email: 'hannah@acme.io', role: 'viewer', status: 'suspended', department: 'Operations', lastActiveAt: '2026-11-28T14:05:00Z' },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getInitials(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function formatActivityDate(iso) {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function validateInviteForm(form, members) {
  const email = form.email.trim().toLowerCase();
  const name = form.name.trim();
  if (!name) return 'Full name is required.';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.';
  if (members.some((m) => m.email.toLowerCase() === email)) return 'A member with this email already exists.';
  if (!ROLES.some((r) => r.id === form.role)) return 'Select a valid role.';
  return null;
}

function filterAndSortMembers(members, filters) {
  const q = filters.query.trim().toLowerCase();
  const filtered = members.filter((member) => {
    const matchesQuery =
      !q ||
      member.name.toLowerCase().includes(q) ||
      member.email.toLowerCase().includes(q) ||
      (member.department || '').toLowerCase().includes(q);
    const matchesRole = filters.role === 'all' || member.role === filters.role;
    const matchesStatus = filters.status === 'all' || member.status === filters.status;
    return matchesQuery && matchesRole && matchesStatus;
  });

  const factor = filters.sortDir === 'desc' ? -1 : 1;
  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'role') {
      const rankA = ROLES.find((r) => r.id === a.role)?.rank ?? 0;
      const rankB = ROLES.find((r) => r.id === b.role)?.rank ?? 0;
      return (rankA - rankB) * factor;
    }
    if (filters.sortBy === 'status') return a.status.localeCompare(b.status) * factor;
    return a.name.localeCompare(b.name) * factor;
  });
}

function summarizeMembers(members) {
  return members.reduce(
    (acc, member) => {
      acc.total += 1;
      acc[member.status] = (acc[member.status] || 0) + 1;
      return acc;
    },
    { total: 0, active: 0, pending: 0, suspended: 0 }
  );
}

function areMatricesEqual(left, right) {
  return ROLES.every(({ id }) => {
    const a = new Set(left[id] || []);
    const b = new Set(right[id] || []);
    if (a.size !== b.size) return false;
    for (const perm of a) {
      if (!b.has(perm)) return false;
    }
    return true;
  });
}

function useTeamDirectory(initialMembers) {
  const [members, setMembers] = useState(() => initialMembers || SEED_MEMBERS);
  const [pendingRemoval, setPendingRemoval] = useState(null);
  const [notice, setNotice] = useState(null);

  const inviteMember = useCallback(async ({ name, email, role, department }, onInviteMember) => {
    const newMember = { id: `u-${Date.now()}`, name: name.trim(), email: email.trim().toLowerCase(), role, status: 'pending', department: department.trim() || 'General', lastActiveAt: null };
    await onInviteMember?.(newMember);
    setMembers((prev) => [newMember, ...prev]);
    setNotice(`Invitation sent to ${newMember.email}`);
  }, []);

  const changeRole = useCallback((memberId, nextRole) => {
    setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, role: nextRole } : m)));
    setNotice('Member role updated');
  }, []);

  const toggleSuspended = useCallback((memberId) => {
    setMembers((prev) => prev.map((m) => (m.id !== memberId || m.status === 'pending' ? m : { ...m, status: m.status === 'suspended' ? 'active' : 'suspended' })));
  }, []);

  const resendInvite = useCallback((member) => {
    setNotice(`Invitation resent to ${member.email}`);
  }, []);

  const confirmRemove = useCallback(() => {
    if (!pendingRemoval) return;
    setMembers((prev) => prev.filter((m) => m.id !== pendingRemoval.id));
    setNotice(`Removed ${pendingRemoval.name} from the team`);
    setPendingRemoval(null);
  }, [pendingRemoval]);

  return { members, pendingRemoval, notice, clearNotice: () => setNotice(null), setPendingRemoval, inviteMember, changeRole, toggleSuspended, resendInvite, confirmRemove };
}

function useRolePermissions(initialMatrix, onSavePermissions) {
  const [savedMatrix, setSavedMatrix] = useState(() => initialMatrix || DEFAULT_ROLE_MATRIX);
  const [draftMatrix, setDraftMatrix] = useState(() => initialMatrix || DEFAULT_ROLE_MATRIX);
  const [isSaving, setIsSaving] = useState(false);

  const isDirty = useMemo(() => !areMatricesEqual(savedMatrix, draftMatrix), [savedMatrix, draftMatrix]);

  const togglePermission = useCallback((roleId, permId) => {
    if (roleId === 'owner') return;
    setDraftMatrix((prev) => {
      const current = prev[roleId] || [];
      const exists = current.includes(permId);
      const updated = exists ? current.filter((id) => id !== permId) : [...current, permId];
      return { ...prev, [roleId]: updated };
    });
  }, []);

  const toggleGroup = useCallback((roleId, groupItems) => {
    if (roleId === 'owner') return;
    setDraftMatrix((prev) => {
      const current = new Set(prev[roleId] || []);
      const groupIds = groupItems.map((item) => item.id);
      const allSelected = groupIds.every((id) => current.has(id));
      groupIds.forEach((id) => {
        if (allSelected) current.delete(id);
        else current.add(id);
      });
      return { ...prev, [roleId]: Array.from(current) };
    });
  }, []);

  const resetDefaults = useCallback((roleId) => {
    setDraftMatrix((prev) => ({ ...prev, [roleId]: [...DEFAULT_ROLE_MATRIX[roleId]] }));
  }, []);

  const discardChanges = useCallback(() => {
    setDraftMatrix(savedMatrix);
  }, [savedMatrix]);

  const saveChanges = useCallback(async () => {
    setIsSaving(true);
    try {
      await onSavePermissions?.(draftMatrix);
      setSavedMatrix(draftMatrix);
    } finally {
      setIsSaving(false);
    }
  }, [draftMatrix, onSavePermissions]);

  return { draftMatrix, isDirty, isSaving, togglePermission, toggleGroup, resetDefaults, discardChanges, saveChanges };
}

function SummaryStats({ stats }) {
  const cards = [
    { label: 'Total Members', value: stats.total },
    { label: 'Active', value: stats.active },
    { label: 'Pending Invites', value: stats.pending },
    { label: 'Suspended', value: stats.suspended },
  ];
  return (
    <div className="tm-stats-grid">
      {cards.map((card) => (
        <div key={card.label} className="tm-stat-card">
          <span className="tm-stat-label">{card.label}</span>
          <strong className="tm-stat-value">{card.value}</strong>
        </div>
      ))}
    </div>
  );
}

function DirectoryToolbar({ filters, onFilterChange, onOpenInvite }) {
  return (
    <div className="tm-toolbar">
      <input
        type="search"
        placeholder="Search by name, email, or department"
        value={filters.query}
        onChange={(e) => onFilterChange({ query: e.target.value })}
        aria-label="Search team members"
      />
      <select value={filters.role} onChange={(e) => onFilterChange({ role: e.target.value })} aria-label="Filter by role">
        <option value="all">All Roles</option>
        {ROLES.map((role) => (
          <option key={role.id} value={role.id}>{role.label}</option>
        ))}
      </select>
      <select value={filters.status} onChange={(e) => onFilterChange({ status: e.target.value })} aria-label="Filter by status">
        <option value="all">All Statuses</option>
        <option value="active">Active</option>
        <option value="pending">Pending</option>
        <option value="suspended">Suspended</option>
      </select>
      <select value={filters.sortBy} onChange={(e) => onFilterChange({ sortBy: e.target.value })} aria-label="Sort members">
        <option value="name">Sort: Name</option>
        <option value="role">Sort: Role</option>
        <option value="status">Sort: Status</option>
      </select>
      <button type="button" onClick={() => onFilterChange({ sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc' })}>
        {filters.sortDir === 'asc' ? 'Asc' : 'Desc'}
      </button>
      <button type="button" className="tm-primary-btn" onClick={onOpenInvite}>
        Invite Member
      </button>
    </div>
  );
}

function MemberRow({ member, currentUserId, onRoleChange, onToggleSuspended, onResendInvite, onRequestRemove }) {
  const isSelf = member.id === currentUserId;
  const isOwner = member.role === 'owner';

  return (
    <tr className="tm-row">
      <td>
        <div className="tm-member-cell">
          <span className="tm-avatar">{getInitials(member.name)}</span>
          <div>
            <div className="tm-member-name">{member.name} {isSelf && <span className="tm-self-tag">(You)</span>}</div>
            <div className="tm-member-email">{member.email}</div>
          </div>
        </div>
      </td>
      <td>{member.department || 'General'}</td>
      <td>
        <select value={member.role} disabled={isOwner || isSelf} aria-label={`Role for ${member.name}`} onChange={(e) => onRoleChange(member.id, e.target.value)}>
          {ROLES.map((role) => (
            <option key={role.id} value={role.id}>{role.label}</option>
          ))}
        </select>
      </td>
      <td><span className={`tm-status-pill tm-status-${member.status}`}>{member.status}</span></td>
      <td>{formatActivityDate(member.lastActiveAt)}</td>
      <td className="tm-row-actions">
        {member.status === 'pending' ? (
          <button type="button" onClick={() => onResendInvite(member)}>Resend</button>
        ) : (
          <button type="button" disabled={isOwner || isSelf} onClick={() => onToggleSuspended(member.id)}>
            {member.status === 'suspended' ? 'Restore' : 'Suspend'}
          </button>
        )}
        <button type="button" disabled={isOwner || isSelf} onClick={() => onRequestRemove(member)}>Remove</button>
      </td>
    </tr>
  );
}

function InviteMemberModal({ isOpen, members, onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'editor', department: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateInviteForm(form, members);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(form);
      setForm({ name: '', email: '', role: 'editor', department: '' });
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to send invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Invite team member">
      <form className="tm-modal" onSubmit={handleSubmit}>
        <h3>Invite Team Member</h3>
        {error && <p className="tm-error" role="alert">{error}</p>}
        <label>
          Full Name
          <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        </label>
        <label>
          Work Email
          <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
        </label>
        <label>
          Department
          <input type="text" value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} />
        </label>
        <label>
          Assigned Role
          <select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
            {ROLES.filter((r) => r.id !== 'owner').map((role) => (
              <option key={role.id} value={role.id}>{role.label}</option>
            ))}
          </select>
        </label>
        <div className="tm-modal-actions">
          <button type="button" onClick={onClose} disabled={submitting}>Cancel</button>
          <button type="submit" disabled={submitting}>{submitting ? 'Sending...' : 'Send Invite'}</button>
        </div>
      </form>
    </div>
  );
}

function RolePermissionsEditor({ selectedRole, draftMatrix, isDirty, isSaving, onSelectRole, onTogglePermission, onToggleGroup, onResetDefaults, onDiscard, onSave }) {
  const roleMeta = ROLES.find((r) => r.id === selectedRole) || ROLES[1];
  const granted = new Set(draftMatrix[selectedRole] || []);
  const locked = selectedRole === 'owner';

  return (
    <div className="tm-permissions-layout">
      <aside className="tm-role-list" aria-label="Roles">
        {ROLES.map((role) => (
          <button key={role.id} type="button" className={role.id === selectedRole ? 'tm-role-tab tm-role-tab-active' : 'tm-role-tab'} onClick={() => onSelectRole(role.id)}>
            <span>{role.label}</span>
            <small>{(draftMatrix[role.id] || []).length} perms</small>
          </button>
        ))}
      </aside>
      <div className="tm-permissions-panel">
        <div className="tm-permissions-header">
          <div><h3>{roleMeta.label} Permissions</h3><p>{roleMeta.description}</p></div>
          {!locked && <button type="button" onClick={() => onResetDefaults(selectedRole)}>Reset Role Defaults</button>}
        </div>
        {locked && <p className="tm-locked-note">Owner permissions are locked and include full workspace access.</p>}
        <div className="tm-groups">
          {PERMISSION_GROUPS.map((group) => {
            const allChecked = group.items.every((item) => granted.has(item.id));
            return (
              <section key={group.id} className="tm-perm-group">
                <header className="tm-perm-group-header">
                  <h4>{group.label}</h4>
                  <button type="button" disabled={locked} onClick={() => onToggleGroup(selectedRole, group.items)}>{allChecked ? 'Clear Group' : 'Select All'}</button>
                </header>
                <ul className="tm-perm-list">
                  {group.items.map((item) => (
                    <li key={item.id} className="tm-perm-item">
                      <label>
                        <input type="checkbox" disabled={locked} checked={granted.has(item.id)} onChange={() => onTogglePermission(selectedRole, item.id)} />
                        <span><strong>{item.label}</strong><small>{item.description}</small></span>
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        {isDirty && (
          <div className="tm-save-bar">
            <span>Unsaved permission policy updates</span>
            <div>
              <button type="button" onClick={onDiscard} disabled={isSaving}>Discard</button>
              <button type="button" onClick={onSave} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Policy'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TeamManagementConsole({ initialMembers, initialPermissions, currentUserId = 'u-1', onInviteMember, onSavePermissions }) {
  const [activeTab, setActiveTab] = useState('directory');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState('admin');
  const [filters, setFilters] = useState({ query: '', role: 'all', status: 'all', sortBy: 'name', sortDir: 'asc' });

  const directory = useTeamDirectory(initialMembers);
  const permissions = useRolePermissions(initialPermissions, onSavePermissions);
  const stats = useMemo(() => summarizeMembers(directory.members), [directory.members]);
  const visibleMembers = useMemo(() => filterAndSortMembers(directory.members, filters), [directory.members, filters]);
  const updateFilters = useCallback((patch) => setFilters((prev) => ({ ...prev, ...patch })), []);

  return (
    <section className="tm-console">
      <header className="tm-header">
        <div>
          <h1>Team &amp; Access Control</h1>
          <p>Manage workspace members, pending invitations, and role permissions.</p>
        </div>
        <div className="tm-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={activeTab === 'directory'} onClick={() => setActiveTab('directory')}>
            Directory ({directory.members.length})
          </button>
          <button type="button" role="tab" aria-selected={activeTab === 'permissions'} onClick={() => setActiveTab('permissions')}>
            Role Permissions
          </button>
        </div>
      </header>

      {directory.notice && (
        <div className="tm-notice" role="status">
          <span>{directory.notice}</span>
          <button type="button" onClick={directory.clearNotice}>Dismiss</button>
        </div>
      )}

      <SummaryStats stats={stats} />

      {activeTab === 'directory' ? (
        <>
          <DirectoryToolbar filters={filters} onFilterChange={updateFilters} onOpenInvite={() => setInviteOpen(true)} />
          <table className="tm-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="tm-empty">No team members match the current filters.</td>
                </tr>
              ) : (
                visibleMembers.map((member) => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    currentUserId={currentUserId}
                    onRoleChange={directory.changeRole}
                    onToggleSuspended={directory.toggleSuspended}
                    onResendInvite={directory.resendInvite}
                    onRequestRemove={directory.setPendingRemoval}
                  />
                ))
              )}
            </tbody>
          </table>
        </>
      ) : (
        <RolePermissionsEditor
          selectedRole={selectedRole}
          draftMatrix={permissions.draftMatrix}
          isDirty={permissions.isDirty}
          isSaving={permissions.isSaving}
          onSelectRole={setSelectedRole}
          onTogglePermission={permissions.togglePermission}
          onToggleGroup={permissions.toggleGroup}
          onResetDefaults={permissions.resetDefaults}
          onDiscard={permissions.discardChanges}
          onSave={permissions.saveChanges}
        />
      )}

      <InviteMemberModal
        isOpen={inviteOpen}
        members={directory.members}
        onClose={() => setInviteOpen(false)}
        onSubmit={(form) => directory.inviteMember(form, onInviteMember)}
      />

      {directory.pendingRemoval && (
        <div className="tm-modal-backdrop" role="alertdialog" aria-modal="true">
          <div className="tm-modal">
            <h3>Remove Team Member</h3>
            <p>Remove <strong>{directory.pendingRemoval.name}</strong> ({directory.pendingRemoval.email}) from this workspace?</p>
            <div className="tm-modal-actions">
              <button type="button" onClick={() => directory.setPendingRemoval(null)}>Cancel</button>
              <button type="button" onClick={directory.confirmRemove}>Confirm Removal</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
