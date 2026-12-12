import React, { useCallback, useMemo, useState } from 'react';

export type PermissionAction = 'read' | 'write' | 'delete' | 'admin';

export interface PermissionResource {
  id: string;
  category: string;
  label: string;
  description: string;
}

export interface RoleDefinition {
  id: string;
  name: string;
  grants: Record<string, PermissionAction[]>;
}

export interface RoleMatrixEditorProps {
  roles: RoleDefinition[];
  resources: PermissionResource[];
  onSaveRole: (updatedRole: RoleDefinition) => void;
}

const ALL_ACTIONS: PermissionAction[] = ['read', 'write', 'delete', 'admin'];

function groupByCategory(resources: PermissionResource[]): Record<string, PermissionResource[]> {
  return resources.reduce<Record<string, PermissionResource[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});
}

const ResourcePermissionRow: React.FC<{
  resource: PermissionResource;
  grantedActions: PermissionAction[];
  onToggleAction: (resourceId: string, action: PermissionAction) => void;
}> = ({ resource, grantedActions, onToggleAction }) => (
  <tr className="matrix-row">
    <td>
      <div className="resource-title">{resource.label}</div>
      <div className="resource-desc">{resource.description}</div>
    </td>
    {ALL_ACTIONS.map((action) => (
      <td key={action} className="action-cell">
        <input
          type="checkbox"
          aria-label={`${resource.label} ${action}`}
          checked={grantedActions.includes(action)}
          onChange={() => onToggleAction(resource.id, action)}
        />
      </td>
    ))}
  </tr>
);

export const RoleMatrixEditor: React.FC<RoleMatrixEditorProps> = ({
  roles,
  resources,
  onSaveRole,
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(roles[0]?.id ?? '');
  const [draftGrants, setDraftGrants] = useState<Record<string, PermissionAction[]>>(
    () => roles[0]?.grants ?? {}
  );
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const groupedResources = useMemo(() => groupByCategory(resources), [resources]);
  const selectedRole = useMemo(
    () => roles.find((role) => role.id === selectedRoleId) ?? null,
    [roles, selectedRoleId]
  );

  const handleSelectRole = useCallback(
    (roleId: string) => {
      setSelectedRoleId(roleId);
      const nextRole = roles.find((r) => r.id === roleId);
      setDraftGrants(nextRole ? { ...nextRole.grants } : {});
    },
    [roles]
  );

  const handleToggleAction = useCallback((resourceId: string, action: PermissionAction) => {
    setDraftGrants((prev) => {
      const current = prev[resourceId] ?? [];
      const updated = current.includes(action)
        ? current.filter((item) => item !== action)
        : [...current, action];
      return { ...prev, [resourceId]: updated };
    });
  }, []);

  const handleToggleCategoryAll = useCallback(
    (category: string, enable: boolean) => {
      const items = groupedResources[category] ?? [];
      setDraftGrants((prev) => {
        const next = { ...prev };
        items.forEach((res) => {
          next[res.id] = enable ? [...ALL_ACTIONS] : [];
        });
        return next;
      });
    },
    [groupedResources]
  );

  const totalGrantedCount = useMemo(
    () => Object.values(draftGrants).reduce((sum, list) => sum + list.length, 0),
    [draftGrants]
  );

  return (
    <div className="role-matrix-editor">
      <header className="matrix-toolbar">
        <label htmlFor="role-select">Active Role</label>
        <select id="role-select" value={selectedRoleId} onChange={(e) => handleSelectRole(e.target.value)}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
        <span className="grant-summary">{totalGrantedCount} permissions enabled</span>
        <button
          type="button"
          disabled={!selectedRole}
          onClick={() => selectedRole && onSaveRole({ ...selectedRole, grants: draftGrants })}
        >
          Save Permissions
        </button>
      </header>
      <div className="accordion-list">
        {Object.entries(groupedResources).map(([category, items]) => {
          const isOpen = expandedCategories[category] ?? true;
          return (
            <section key={category} className="accordion-group">
              <div className="accordion-header">
                <button
                  type="button"
                  onClick={() => setExpandedCategories((prev) => ({ ...prev, [category]: !prev[category] }))}
                >
                  {isOpen ? 'Collapse' : 'Expand'} {category} ({items.length})
                </button>
                <div className="bulk-actions">
                  <button type="button" onClick={() => handleToggleCategoryAll(category, true)}>Grant All</button>
                  <button type="button" onClick={() => handleToggleCategoryAll(category, false)}>Revoke All</button>
                </div>
              </div>
              {isOpen && (
                <table className="matrix-table">
                  <thead>
                    <tr><th>Resource</th>{ALL_ACTIONS.map((a) => <th key={a}>{a.toUpperCase()}</th>)}</tr>
                  </thead>
                  <tbody>
                    {items.map((res) => (
                      <ResourcePermissionRow
                        key={res.id}
                        resource={res}
                        grantedActions={draftGrants[res.id] ?? []}
                        onToggleAction={handleToggleAction}
                      />
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
