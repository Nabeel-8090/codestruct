const ROLE_HIERARCHY = Object.freeze({
  viewer: 1,
  member: 2,
  admin: 3,
  owner: 4,
});

const DEFAULT_TTL_HOURS = 72;
const MS_PER_HOUR = 3_600_000;

function normalizeEmail(email) {
  const trimmed = String(email || '').trim().toLowerCase();
  if (!trimmed.includes('@') || trimmed.startsWith('@') || trimmed.endsWith('@')) {
    throw new Error('Invalid email address');
  }
  return trimmed;
}

function getRoleRank(role) {
  const rank = ROLE_HIERARCHY[role];
  if (!rank) {
    throw new Error(`Unsupported role: ${role}`);
  }
  return rank;
}

function generateToken(length = 24) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(length);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export class TeamInvitationService {
  constructor({ maxSeats = 25, ttlHours = DEFAULT_TTL_HOURS } = {}) {
    this.maxSeats = maxSeats;
    this.ttlHours = ttlHours;
    this.invitations = new Map();
  }

  assertCanAssignRole(actorRole, targetRole) {
    const actorRank = getRoleRank(actorRole);
    const targetRank = getRoleRank(targetRole);
    if (actorRank < ROLE_HIERARCHY.admin) {
      throw new Error('Insufficient permissions to manage invitations');
    }
    if (targetRank >= actorRank && actorRole !== 'owner') {
      throw new Error('Cannot assign a role equal to or higher than your own');
    }
  }

  assertSeatCapacity(team, now = Date.now()) {
    const activeMembers = Array.isArray(team.members) ? team.members.length : 0;
    const activeInvites = this.countPendingInvitations(team.id, now);
    const limit = team.seatLimit ?? this.maxSeats;
    if (activeMembers + activeInvites >= limit) {
      throw new Error('Team seat limit reached');
    }
  }

  countPendingInvitations(teamId, now = Date.now()) {
    let count = 0;
    for (const invite of this.invitations.values()) {
      if (invite.teamId === teamId && invite.status === 'pending' && invite.expiresAt > now) {
        count += 1;
      }
    }
    return count;
  }

  createInvitation({ team, actor, email, role = 'member', ttlHours = this.ttlHours, now = Date.now() }) {
    this.assertCanAssignRole(actor.role, role);
    const normalizedEmail = normalizeEmail(email);

    const existingMember = (team.members || []).some(
      (member) => normalizeEmail(member.email) === normalizedEmail
    );
    if (existingMember) {
      throw new Error('User is already a member of the team');
    }

    this.assertSeatCapacity(team, now);

    for (const invite of this.invitations.values()) {
      if (invite.teamId === team.id && invite.email === normalizedEmail && invite.status === 'pending') {
        invite.status = 'superseded';
      }
    }

    const token = generateToken();
    const record = {
      token,
      teamId: team.id,
      email: normalizedEmail,
      role,
      invitedBy: actor.id,
      status: 'pending',
      createdAt: now,
      expiresAt: now + ttlHours * MS_PER_HOUR,
    };
    this.invitations.set(token, record);
    return { ...record };
  }

  validateInvitation(token, now = Date.now()) {
    const record = this.invitations.get(token);
    if (!record) {
      throw new Error('Invitation not found');
    }
    if (record.status !== 'pending') {
      throw new Error(`Invitation is ${record.status}`);
    }
    if (record.expiresAt <= now) {
      record.status = 'expired';
      throw new Error('Invitation has expired');
    }
    return record;
  }

  acceptInvitation({ token, user, team, now = Date.now() }) {
    const record = this.validateInvitation(token, now);
    if (record.teamId !== team.id) {
      throw new Error('Invitation does not belong to this team');
    }
    if (normalizeEmail(user.email) !== record.email) {
      throw new Error('Invitation email mismatch');
    }
    const limit = team.seatLimit ?? this.maxSeats;
    if ((team.members || []).length >= limit) {
      throw new Error('Team seat limit reached');
    }

    record.status = 'accepted';
    record.acceptedAt = now;
    const membership = { userId: user.id, email: record.email, role: record.role, joinedAt: now };
    team.members = [...(team.members || []), membership];
    return membership;
  }

  revokeInvitation({ token, actor, team }) {
    const record = this.invitations.get(token);
    if (!record || record.teamId !== team.id) {
      throw new Error('Invitation not found');
    }
    this.assertCanAssignRole(actor.role, record.role);
    record.status = 'revoked';
    return { ...record };
  }
}
