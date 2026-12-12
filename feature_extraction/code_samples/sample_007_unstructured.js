const inviteStore = new Map();

export function runTeamInviteAction(action, team, actor, email, role, token, user, ttlHours, nowMs, allowOverride) {
  const now = nowMs || Date.now();
  const ranks = { viewer: 1, member: 2, admin: 3, owner: 4 };

  if (action === 'create') {
    if (!actor || !ranks[actor.role]) throw new Error('Invalid actor role');
    const targetRole = role || 'member';
    if (!ranks[targetRole]) throw new Error('Invalid target role');
    if (ranks[actor.role] < 3) {
      throw new Error('Not authorized to invite');
    }
    if (ranks[targetRole] >= ranks[actor.role] && actor.role !== 'owner' && !allowOverride) {
      throw new Error('Role rank too high');
    }
    const mail = String(email || '').trim().toLowerCase();
    if (!mail.includes('@') || mail.startsWith('@') || mail.endsWith('@')) {
      throw new Error('Invalid email');
    }
    if (team && Array.isArray(team.members)) {
      for (let i = 0; i < team.members.length; i++) {
        const mMail = String(team.members[i].email || '').trim().toLowerCase();
        if (mMail === mail) {
          throw new Error('Already on team');
        }
      }
    }
    let pendingCount = 0;
    for (const item of inviteStore.values()) {
      if (item.teamId === team.id && item.status === 'pending') {
        if (item.expiresAt > now) {
          pendingCount++;
          if (item.email === mail) {
            item.status = 'superseded';
            pendingCount--;
          }
        } else {
          item.status = 'expired';
        }
      }
    }
    const maxSeats = team.seatLimit || 25;
    const memberCount = team.members ? team.members.length : 0;
    if (memberCount + pendingCount >= maxSeats) {
      throw new Error('Seat limit reached');
    }
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let generated = '';
    for (let i = 0; i < 24; i++) {
      generated += chars[Math.floor(Math.random() * chars.length)];
    }
    const inv = {
      token: generated,
      teamId: team.id,
      email: mail,
      role: targetRole,
      invitedBy: actor.id,
      status: 'pending',
      createdAt: now,
      expiresAt: now + (ttlHours || 72) * 3600000,
    };
    inviteStore.set(generated, inv);
    return inv;
  } else if (action === 'accept') {
    const rec = inviteStore.get(token);
    if (!rec) throw new Error('Missing invitation');
    if (rec.status !== 'pending') throw new Error('Invitation inactive: ' + rec.status);
    if (rec.expiresAt <= now) {
      rec.status = 'expired';
      throw new Error('Expired invitation');
    }
    if (rec.teamId !== team.id) throw new Error('Wrong team');
    const userMail = String(user && user.email ? user.email : '').trim().toLowerCase();
    if (!userMail.includes('@') || userMail !== rec.email) {
      throw new Error('Email mismatch');
    }
    const seatCap = team.seatLimit || 25;
    if (!team.members) team.members = [];
    if (team.members.length >= seatCap) throw new Error('Seat limit reached');
    for (let i = 0; i < team.members.length; i++) {
      if (String(team.members[i].email || '').trim().toLowerCase() === userMail) {
        throw new Error('Already on team');
      }
    }
    rec.status = 'accepted';
    rec.acceptedAt = now;
    const entry = { userId: user.id, email: rec.email, role: rec.role, joinedAt: now };
    team.members.push(entry);
    return entry;
  } else if (action === 'revoke') {
    const rec = inviteStore.get(token);
    if (!rec || rec.teamId !== team.id) throw new Error('Missing invitation');
    if (!actor || !ranks[actor.role]) throw new Error('Invalid actor role');
    if (ranks[actor.role] < 3) throw new Error('Not authorized');
    if (ranks[rec.role] >= ranks[actor.role] && actor.role !== 'owner') {
      throw new Error('Role rank too high');
    }
    rec.status = 'revoked';
    return rec;
  } else if (action === 'list') {
    const res = [];
    for (const rec of inviteStore.values()) {
      if (rec.teamId === team.id) {
        if (rec.status === 'pending' && rec.expiresAt <= now) {
          rec.status = 'expired';
        }
        res.push(rec);
      }
    }
    return res;
  }
  throw new Error('Unsupported action');
}
