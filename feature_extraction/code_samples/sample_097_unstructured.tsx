import React, { useState } from 'react';

export function RoleMatrixEditor(props: any) {
  const [activeRole, setActiveRole] = useState<any>(
    props.roles && props.roles.length > 0 ? props.roles[0].id : ''
  );
  const [grantsMap, setGrantsMap] = useState<any>(
    props.roles && props.roles.length > 0 ? { ...props.roles[0].grants } : {}
  );
  const [openMap, setOpenMap] = useState<any>({});
  const [savedNotice, setSavedNotice] = useState<any>('');

  const categories: any[] = [];
  const byCat: any = {};
  if (props.resources) {
    for (let i = 0; i < props.resources.length; i++) {
      const r = props.resources[i];
      if (!byCat[r.category]) {
        byCat[r.category] = [];
        categories.push(r.category);
      }
      byCat[r.category].push(r);
    }
  }

  let count = 0;
  const keys = Object.keys(grantsMap);
  for (let i = 0; i < keys.length; i++) {
    const arr = grantsMap[keys[i]];
    if (arr && arr.length) count += arr.length;
  }

  return (
    <div className="role-matrix-editor">
      <div className="matrix-toolbar">
        <label>Active Role</label>
        <select
          value={activeRole}
          onChange={(e: any) => {
            const val = e.target.value;
            setActiveRole(val);
            setSavedNotice('');
            let found: any = null;
            for (let i = 0; i < (props.roles || []).length; i++) {
              if (props.roles[i].id === val) { found = props.roles[i]; break; }
            }
            setGrantsMap(found && found.grants ? { ...found.grants } : {});
          }}
        >
          {(props.roles || []).map((role: any) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
        <span className="grant-summary">{count} permissions enabled</span>
        <button
          type="button"
          onClick={() => {
            let targetRole: any = null;
            for (let i = 0; i < (props.roles || []).length; i++) {
              if (props.roles[i].id === activeRole) { targetRole = props.roles[i]; break; }
            }
            if (targetRole && props.onSaveRole) {
              props.onSaveRole({ id: targetRole.id, name: targetRole.name, grants: grantsMap });
              setSavedNotice('Saved role ' + targetRole.name);
            }
          }}
        >
          Save Permissions
        </button>
        {savedNotice ? <span className="saved-pill">{savedNotice}</span> : null}
      </div>
      <div className="accordion-list">
        {categories.map((cat: any) => {
          const isOpen = openMap[cat] === undefined ? true : openMap[cat];
          const items = byCat[cat] || [];
          return (
            <div key={cat} className="accordion-group">
              <div className="accordion-header">
                <button
                  type="button"
                  onClick={() => setOpenMap({ ...openMap, [cat]: !isOpen })}
                >
                  {isOpen ? 'Collapse' : 'Expand'} {cat} ({items.length})
                </button>
                <div className="bulk-actions">
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...grantsMap };
                      for (let i = 0; i < items.length; i++) next[items[i].id] = ['read', 'write', 'delete', 'admin'];
                      setGrantsMap(next);
                    }}
                  >
                    Grant All
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...grantsMap };
                      for (let i = 0; i < items.length; i++) next[items[i].id] = [];
                      setGrantsMap(next);
                    }}
                  >
                    Revoke All
                  </button>
                </div>
              </div>
              {isOpen ? (
                <table className="matrix-table">
                  <thead>
                    <tr><th>Resource</th><th>READ</th><th>WRITE</th><th>DELETE</th><th>ADMIN</th></tr>
                  </thead>
                  <tbody>
                    {items.map((res: any) => {
                      const list = grantsMap[res.id] || [];
                      return (
                        <tr key={res.id} className="matrix-row">
                          <td>
                            <div className="resource-title">{res.label}</div>
                            <div className="resource-desc">{res.description}</div>
                          </td>
                          <td className="action-cell">
                            <input type="checkbox" checked={list.indexOf('read') >= 0} onChange={() => {
                              const cur = grantsMap[res.id] ? [...grantsMap[res.id]] : [];
                              const idx = cur.indexOf('read');
                              if (idx >= 0) cur.splice(idx, 1); else cur.push('read');
                              setGrantsMap({ ...grantsMap, [res.id]: cur });
                            }} />
                          </td>
                          <td className="action-cell">
                            <input type="checkbox" checked={list.indexOf('write') >= 0} onChange={() => {
                              const cur = grantsMap[res.id] ? [...grantsMap[res.id]] : [];
                              const idx = cur.indexOf('write');
                              if (idx >= 0) cur.splice(idx, 1); else cur.push('write');
                              setGrantsMap({ ...grantsMap, [res.id]: cur });
                            }} />
                          </td>
                          <td className="action-cell">
                            <input type="checkbox" checked={list.indexOf('delete') >= 0} onChange={() => {
                              const cur = grantsMap[res.id] ? [...grantsMap[res.id]] : [];
                              const idx = cur.indexOf('delete');
                              if (idx >= 0) cur.splice(idx, 1); else cur.push('delete');
                              setGrantsMap({ ...grantsMap, [res.id]: cur });
                            }} />
                          </td>
                          <td className="action-cell">
                            <input type="checkbox" checked={list.indexOf('admin') >= 0} onChange={() => {
                              const cur = grantsMap[res.id] ? [...grantsMap[res.id]] : [];
                              const idx = cur.indexOf('admin');
                              if (idx >= 0) cur.splice(idx, 1); else cur.push('admin');
                              setGrantsMap({ ...grantsMap, [res.id]: cur });
                            }} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
