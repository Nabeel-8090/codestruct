export const CHANNELS = Object.freeze({
  EMAIL: 'email',
  SMS: 'sms',
  PUSH: 'push',
});

export const PRIORITIES = Object.freeze({
  LOW: 'low',
  NORMAL: 'normal',
  HIGH: 'high',
  URGENT: 'urgent',
});

const PRIORITY_WEIGHTS = Object.freeze({
  low: 1,
  normal: 2,
  high: 3,
  urgent: 4,
});

const DEFAULT_CHANNEL_ORDER = [CHANNELS.PUSH, CHANNELS.EMAIL, CHANNELS.SMS];
const DIGEST_INTERVALS_MS = Object.freeze({
  hourly: 3_600_000,
  daily: 86_400_000,
  weekly: 604_800_000,
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolvePath(source, pathExpression) {
  const segments = pathExpression.split('.');
  let cursor = source;
  for (const segment of segments) {
    if (cursor === null || cursor === undefined) {
      return undefined;
    }
    cursor = cursor[segment];
  }
  return cursor;
}

function applyTemplateFilter(value, filterExpr) {
  if (!filterExpr) {
    return value;
  }
  const [name, arg] = filterExpr.split(':');
  const text = String(value ?? '');
  switch (name.trim()) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'trim':
      return text.trim();
    case 'truncate': {
      const maxLen = Number(arg) || 80;
      return text.length > maxLen ? `${text.slice(0, Math.max(0, maxLen - 3))}...` : text;
    }
    default:
      return text;
  }
}

export class TemplateCompiler {
  constructor() {
    this.registry = new Map();
    this.compiledCache = new Map();
  }

  register(templateId, channelTemplates) {
    if (!templateId || typeof channelTemplates !== 'object') {
      throw new TypeError('Template id and channel map are required');
    }
    this.registry.set(templateId, channelTemplates);
    for (const key of this.compiledCache.keys()) {
      if (key.startsWith(`${templateId}:`)) {
        this.compiledCache.delete(key);
      }
    }
  }

  compileString(source, { htmlEscape = false } = {}) {
    const conditionalPattern = /\{\{#if\s+([\w.]+)\}\}([\s\S]*?)\{\{\/if\}\}/g;
    const tokenPattern = /\{\{\s*([\w.]+)(?:\s*\|\s*([\w:]+))?\s*\}\}/g;

    return (context) => {
      const withConditionals = String(source || '').replace(
        conditionalPattern,
        (_, keyPath, innerBlock) => (resolvePath(context, keyPath) ? innerBlock : '')
      );
      return withConditionals.replace(tokenPattern, (_, keyPath, filterExpr) => {
        const resolved = resolvePath(context, keyPath);
        if (resolved === undefined || resolved === null) {
          return '';
        }
        const formatted = String(applyTemplateFilter(resolved, filterExpr));
        return htmlEscape ? escapeHtml(formatted) : formatted;
      });
    };
  }

  getRenderer(templateId, channel) {
    const cacheKey = `${templateId}:${channel}`;
    if (this.compiledCache.has(cacheKey)) {
      return this.compiledCache.get(cacheKey);
    }
    const spec = this.registry.get(templateId);
    if (!spec || !spec[channel]) {
      throw new Error(`Missing template "${templateId}" for channel "${channel}"`);
    }

    const template = spec[channel];
    let renderer;
    if (channel === CHANNELS.EMAIL) {
      const renderSubject = this.compileString(template.subject || '');
      const renderBody = this.compileString(template.html || template.body || '', { htmlEscape: true });
      const renderText = this.compileString(template.text || template.body || '');
      renderer = (ctx) => ({
        subject: renderSubject(ctx),
        html: renderBody(ctx),
        text: renderText(ctx),
      });
    } else if (channel === CHANNELS.PUSH) {
      const renderTitle = this.compileString(template.title || '');
      const renderBody = this.compileString(template.body || '');
      renderer = (ctx) => ({
        title: renderTitle(ctx),
        body: renderBody(ctx),
      });
    } else {
      const renderBody = this.compileString(template.body || '');
      renderer = (ctx) => ({
        body: renderBody(ctx),
      });
    }

    this.compiledCache.set(cacheKey, renderer);
    return renderer;
  }

  render(templateId, channel, context = {}) {
    const renderer = this.getRenderer(templateId, channel);
    return renderer(context);
  }
}

function parseClockMinutes(hhmm) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
  if (!match) {
    throw new Error(`Invalid clock time: ${hhmm}`);
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error(`Out-of-range clock time: ${hhmm}`);
  }
  return hours * 60 + minutes;
}

function getLocalClockMinutes(timestampMs, timeZone = 'UTC') {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    });
    const parts = formatter.formatToParts(new Date(timestampMs));
    const hourPart = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
    const minutePart = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    return hourPart * 60 + minutePart;
  } catch {
    const date = new Date(timestampMs);
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  }
}

export function isWithinQuietHours(timestampMs, quietHours, timeZone = 'UTC') {
  if (!quietHours || !quietHours.enabled) {
    return false;
  }
  const start = parseClockMinutes(quietHours.start);
  const end = parseClockMinutes(quietHours.end);
  if (start === end) {
    return false;
  }
  const current = getLocalClockMinutes(timestampMs, timeZone);
  if (start < end) {
    return current >= start && current < end;
  }
  return current >= start || current < end;
}

export function computeNextActiveTime(timestampMs, quietHours, timeZone = 'UTC') {
  if (!isWithinQuietHours(timestampMs, quietHours, timeZone)) {
    return timestampMs;
  }
  const end = parseClockMinutes(quietHours.end);
  const current = getLocalClockMinutes(timestampMs, timeZone);
  const deltaMinutes = current <= end ? end - current : 1440 - current + end;
  return timestampMs + Math.max(1, deltaMinutes) * 60_000;
}

export class PreferenceResolver {
  resolveChannels(notification, userPreferences = {}) {
    const topic = notification.topic || 'general';
    const mutedTopics = new Set(userPreferences.mutedTopics || []);
    if (mutedTopics.has(topic) && notification.priority !== PRIORITIES.URGENT) {
      return [];
    }

    const priorityRank = PRIORITY_WEIGHTS[notification.priority || PRIORITIES.NORMAL] ?? 2;
    const preferredOrder = Array.isArray(notification.channels) && notification.channels.length > 0
      ? notification.channels
      : userPreferences.channelOrder || DEFAULT_CHANNEL_ORDER;

    const channelSettings = userPreferences.channels || {};
    return preferredOrder.filter((channel) => {
      const cfg = channelSettings[channel];
      if (!cfg) {
        return true;
      }
      if (cfg.enabled === false) {
        return false;
      }
      const minRank = PRIORITY_WEIGHTS[cfg.minPriority || PRIORITIES.LOW] ?? 1;
      return priorityRank >= minRank;
    });
  }
}

export class ChannelDispatcher {
  constructor(adapters = {}) {
    this.adapters = new Map(Object.entries(adapters));
  }

  registerAdapter(channel, adapterFn) {
    if (typeof adapterFn !== 'function') {
      throw new TypeError('Channel adapter must be a function');
    }
    this.adapters.set(channel, adapterFn);
  }

  buildPayload(channel, user, renderedContent, notification) {
    if (channel === CHANNELS.EMAIL) {
      if (!user.email || !String(user.email).includes('@')) {
        throw new Error('Missing valid email address');
      }
      return {
        to: user.email,
        subject: renderedContent.subject,
        html: renderedContent.html,
        text: renderedContent.text,
        metadata: notification.metadata || {},
      };
    }

    if (channel === CHANNELS.SMS) {
      const phone = String(user.phone || '').trim();
      if (!/^\+?[1-9]\d{6,14}$/.test(phone)) {
        throw new Error('Missing valid phone number');
      }
      const text = String(renderedContent.body || '');
      const segments = Math.max(1, Math.ceil(text.length / 160));
      return {
        to: phone,
        body: text,
        segments,
      };
    }

    if (channel === CHANNELS.PUSH) {
      const tokens = Array.isArray(user.deviceTokens) ? user.deviceTokens.filter(Boolean) : [];
      if (tokens.length === 0) {
        throw new Error('Missing push device tokens');
      }
      return {
        tokens,
        title: renderedContent.title,
        body: renderedContent.body,
        unreadCount: notification.unreadCount ?? 1,
        data: notification.data || {},
      };
    }

    throw new Error(`Unsupported channel: ${channel}`);
  }

  async send(channel, user, renderedContent, notification) {
    const adapter = this.adapters.get(channel);
    if (!adapter) {
      return { ok: false, channel, retryable: false, error: `No adapter registered for ${channel}` };
    }
    try {
      const payload = this.buildPayload(channel, user, renderedContent, notification);
      const receipt = await adapter(payload, user);
      return {
        ok: true,
        channel,
        messageId: receipt?.messageId || `${channel}-${Date.now()}`,
        payload,
      };
    } catch (err) {
      return {
        ok: false,
        channel,
        retryable: Boolean(err?.retryable),
        error: err.message || 'Delivery failure',
      };
    }
  }
}

export class DigestScheduler {
  constructor({ maxBatchSize = 20, defaultCadence = 'hourly' } = {}) {
    this.maxBatchSize = maxBatchSize;
    this.defaultCadence = defaultCadence;
    this.buckets = new Map();
  }

  enqueue({ user, notification, channel, cadence = this.defaultCadence, now = Date.now() }) {
    const intervalMs = DIGEST_INTERVALS_MS[cadence] || DIGEST_INTERVALS_MS.hourly;
    const key = `${user.id}:${channel}:${notification.topic || 'general'}`;
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = {
        key,
        user,
        channel,
        topic: notification.topic || 'general',
        sendAt: now + intervalMs,
        items: [],
      };
      this.buckets.set(key, bucket);
    }
    bucket.items.push({ notification, enqueuedAt: now });
    if (bucket.items.length >= this.maxBatchSize) {
      bucket.sendAt = Math.min(bucket.sendAt, now);
    }
    return { bucketKey: key, sendAt: bucket.sendAt, size: bucket.items.length };
  }

  collectDue(now = Date.now()) {
    const due = [];
    for (const [key, bucket] of this.buckets.entries()) {
      if (bucket.sendAt <= now) {
        due.push(bucket);
        this.buckets.delete(key);
      }
    }
    return due;
  }

  formatDigestContent(bucket) {
    const lines = bucket.items.map((entry, idx) => `${idx + 1}. ${entry.notification.summary || entry.notification.templateId}`);
    if (bucket.channel === CHANNELS.EMAIL) {
      const htmlItems = bucket.items
        .map((entry) => `<li>${escapeHtml(entry.notification.summary || entry.notification.templateId)}</li>`)
        .join('');
      return {
        subject: `${bucket.topic} digest (${bucket.items.length} updates)`,
        html: `<ul>${htmlItems}</ul>`,
        text: lines.join('\n'),
      };
    }
    if (bucket.channel === CHANNELS.PUSH) {
      return {
        title: `${bucket.topic} digest`,
        body: `${bucket.items.length} new updates available`,
      };
    }
    return {
      body: `${bucket.topic}: ${bucket.items.length} updates. ${lines[0] || ''}`.trim(),
    };
  }
}

export class NotificationRouter {
  constructor({
    compiler = new TemplateCompiler(),
    dispatcher = new ChannelDispatcher(),
    preferences = new PreferenceResolver(),
    digestScheduler = new DigestScheduler(),
  } = {}) {
    this.compiler = compiler;
    this.dispatcher = dispatcher;
    this.preferences = preferences;
    this.digestScheduler = digestScheduler;
    this.deferredQueue = [];
    this.deliveryLog = [];
  }

  shouldDigest(notification, userPrefs) {
    if (notification.priority === PRIORITIES.URGENT || notification.immediate) {
      return false;
    }
    return Boolean(userPrefs?.digest?.enabled && notification.digestable !== false);
  }

  async dispatchWithFallback(channels, user, notification) {
    const attempts = [];
    for (const channel of channels) {
      let rendered;
      try {
        rendered = this.compiler.render(notification.templateId, channel, {
          user,
          ...notification.variables,
        });
      } catch (err) {
        attempts.push({ ok: false, channel, error: err.message });
        continue;
      }

      const result = await this.dispatcher.send(channel, user, rendered, notification);
      attempts.push(result);
      if (result.ok) {
        return {
          status: 'delivered',
          channel,
          fallbackUsed: attempts.length > 1,
          messageId: result.messageId,
          attempts,
        };
      }
    }

    return {
      status: 'failed',
      channel: null,
      fallbackUsed: attempts.length > 1,
      attempts,
    };
  }

  async route(notification, user, now = Date.now()) {
    const prefs = user.preferences || {};
    const candidateChannels = this.preferences.resolveChannels(notification, prefs);
    if (candidateChannels.length === 0) {
      const outcome = { status: 'suppressed', reason: 'user_preferences' };
      this.deliveryLog.push({ id: notification.id, userId: user.id, ...outcome, timestamp: now });
      return outcome;
    }

    const urgentBypass = notification.priority === PRIORITIES.URGENT && prefs.quietHours?.allowUrgent !== false;
    if (!urgentBypass && isWithinQuietHours(now, prefs.quietHours, user.timeZone)) {
      const deliverAt = computeNextActiveTime(now, prefs.quietHours, user.timeZone);
      this.deferredQueue.push({ notification, user, deliverAt });
      const outcome = { status: 'deferred', deliverAt };
      this.deliveryLog.push({ id: notification.id, userId: user.id, ...outcome, timestamp: now });
      return outcome;
    }

    if (this.shouldDigest(notification, prefs)) {
      const primaryChannel = candidateChannels[0];
      const queued = this.digestScheduler.enqueue({
        user,
        notification,
        channel: primaryChannel,
        cadence: prefs.digest.cadence,
        now,
      });
      const outcome = { status: 'batched', channel: primaryChannel, ...queued };
      this.deliveryLog.push({ id: notification.id, userId: user.id, ...outcome, timestamp: now });
      return outcome;
    }

    const result = await this.dispatchWithFallback(candidateChannels, user, notification);
    this.deliveryLog.push({ id: notification.id, userId: user.id, ...result, timestamp: now });
    return result;
  }

  async flushPending(now = Date.now()) {
    const remaining = [];
    const results = [];

    for (const entry of this.deferredQueue) {
      if (entry.deliverAt <= now) {
        results.push(await this.route(entry.notification, entry.user, now));
      } else {
        remaining.push(entry);
      }
    }
    this.deferredQueue = remaining;

    const dueDigests = this.digestScheduler.collectDue(now);
    for (const bucket of dueDigests) {
      const content = this.digestScheduler.formatDigestContent(bucket);
      const sent = await this.dispatcher.send(bucket.channel, bucket.user, content, {
        id: bucket.key,
        topic: bucket.topic,
      });
      results.push({ status: sent.ok ? 'digest_delivered' : 'digest_failed', ...sent });
    }

    return results;
  }
}
