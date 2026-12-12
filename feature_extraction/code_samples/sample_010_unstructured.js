const globalTemplates = new Map();
const compiledTemplates = new Map();
const deferredItems = [];
const digestMap = new Map();
const historyRecords = [];

export function registerNotificationTemplate(id, variants) {
  globalTemplates.set(id, variants);
  for (const k of compiledTemplates.keys()) {
    if (k.indexOf(id + ':') === 0) {
      compiledTemplates.delete(k);
    }
  }
}

export async function processNotificationWorkflow(
  action,
  userObj,
  notifId,
  templateId,
  topicName,
  priorityVal,
  variables,
  forcedChannels,
  prefsOverride,
  quietOverride,
  digestOverride,
  adaptersObj,
  nowTimestamp,
  skipQuietCheck,
  summaryText,
  extraData
) {
  const now = nowTimestamp || Date.now();
  const adapters = adaptersObj || {};

  if (action === 'stats') {
    const summary = {
      total: historyRecords.length,
      delivered: 0,
      deferred: 0,
      batched: 0,
      suppressed: 0,
      failed: 0,
      byChannel: { email: 0, sms: 0, push: 0 },
      pendingDeferred: deferredItems.length,
      pendingDigests: digestMap.size,
    };
    for (let i = 0; i < historyRecords.length; i++) {
      const r = historyRecords[i];
      if (r.status === 'delivered') summary.delivered++;
      else if (r.status === 'deferred') summary.deferred++;
      else if (r.status === 'batched') summary.batched++;
      else if (r.status === 'suppressed') summary.suppressed++;
      else if (r.status === 'failed') summary.failed++;
      if (r.channel && summary.byChannel[r.channel] !== undefined) {
        summary.byChannel[r.channel]++;
      }
    }
    return summary;
  }

  if (action === 'cancel') {
    let removed = 0;
    for (let i = deferredItems.length - 1; i >= 0; i--) {
      if (deferredItems[i].notifId === notifId && (!userObj || deferredItems[i].user.id === userObj.id)) {
        deferredItems.splice(i, 1);
        removed++;
      }
    }
    for (const [bKey, bucket] of digestMap.entries()) {
      if (!userObj || bucket.user.id === userObj.id) {
        const before = bucket.items.length;
        bucket.items = bucket.items.filter((it) => it.notifId !== notifId);
        removed += before - bucket.items.length;
        if (bucket.items.length === 0) {
          digestMap.delete(bKey);
        }
      }
    }
    return { cancelled: removed };
  }

  if (action === 'flush') {
    const flushed = [];
    const keepDeferred = [];
    for (let i = 0; i < deferredItems.length; i++) {
      const item = deferredItems[i];
      if (item.deliverAt <= now) {
        const res = await processNotificationWorkflow(
          'send',
          item.user,
          item.notifId,
          item.templateId,
          item.topic,
          item.priority,
          item.variables,
          item.channels,
          item.prefs,
          item.quiet,
          item.digest,
          adapters,
          now,
          true,
          item.summary,
          item.extra
        );
        flushed.push(res);
      } else {
        keepDeferred.push(item);
      }
    }
    deferredItems.length = 0;
    for (let i = 0; i < keepDeferred.length; i++) {
      deferredItems.push(keepDeferred[i]);
    }

    for (const [bKey, bucket] of digestMap.entries()) {
      if (bucket.sendAt <= now) {
        digestMap.delete(bKey);
        const fn = adapters[bucket.channel];
        if (!fn) {
          flushed.push({ status: 'digest_failed', channel: bucket.channel, error: 'Missing adapter' });
        } else {
          let payload = null;
          if (bucket.channel === 'email') {
            let htmlList = '<ul>';
            let textList = '';
            for (let x = 0; x < bucket.items.length; x++) {
              const label = String(bucket.items[x].summary || bucket.items[x].templateId);
              const escaped = label
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
              htmlList += '<li>' + escaped + '</li>';
              textList += (x + 1) + '. ' + label + '\n';
            }
            htmlList += '</ul>';
            payload = {
              to: bucket.user.email,
              subject: bucket.topic + ' digest (' + bucket.items.length + ' updates)',
              html: htmlList,
              text: textList.trim(),
            };
          } else if (bucket.channel === 'push') {
            payload = {
              tokens: bucket.user.deviceTokens || [],
              title: bucket.topic + ' digest',
              body: bucket.items.length + ' new updates available',
              unreadCount: bucket.items.length,
              data: {},
            };
          } else {
            const first = bucket.items[0] ? bucket.items[0].summary || bucket.items[0].templateId : '';
            payload = {
              to: bucket.user.phone,
              body: bucket.topic + ': ' + bucket.items.length + ' updates. ' + first,
              segments: 1,
            };
          }
          try {
            const receipt = await fn(payload, bucket.user);
            flushed.push({
              status: 'digest_delivered',
              channel: bucket.channel,
              messageId: receipt && receipt.messageId ? receipt.messageId : bucket.channel + '-' + now,
            });
          } catch (err) {
            flushed.push({ status: 'digest_failed', channel: bucket.channel, error: err.message });
          }
        }
      }
    }
    return flushed;
  }

  const prefs = prefsOverride || (userObj && userObj.preferences) || {};
  const topic = topicName || 'general';
  const priority = priorityVal || 'normal';
  const weights = { low: 1, normal: 2, high: 3, urgent: 4 };
  const pWeight = weights[priority] || 2;

  let isMuted = false;
  if (Array.isArray(prefs.mutedTopics)) {
    for (let i = 0; i < prefs.mutedTopics.length; i++) {
      if (prefs.mutedTopics[i] === topic && priority !== 'urgent') {
        isMuted = true;
        break;
      }
    }
  }
  if (isMuted) {
    const out = { status: 'suppressed', reason: 'user_preferences' };
    historyRecords.push({ id: notifId, userId: userObj.id, status: out.status, timestamp: now });
    return out;
  }

  const order = forcedChannels && forcedChannels.length
    ? forcedChannels
    : prefs.channelOrder && prefs.channelOrder.length
      ? prefs.channelOrder
      : ['push', 'email', 'sms'];
  const allowedChannels = [];
  for (let i = 0; i < order.length; i++) {
    const ch = order[i];
    const chCfg = prefs.channels && prefs.channels[ch];
    if (!chCfg) {
      allowedChannels.push(ch);
    } else if (chCfg.enabled !== false) {
      const minW = weights[chCfg.minPriority || 'low'] || 1;
      if (pWeight >= minW) {
        allowedChannels.push(ch);
      }
    }
  }

  if (allowedChannels.length === 0) {
    const out = { status: 'suppressed', reason: 'user_preferences' };
    historyRecords.push({ id: notifId, userId: userObj.id, status: out.status, timestamp: now });
    return out;
  }

  const qCfg = quietOverride || prefs.quietHours;
  const bypassQuiet = skipQuietCheck || (priority === 'urgent' && (!qCfg || qCfg.allowUrgent !== false));
  if (!bypassQuiet && qCfg && qCfg.enabled) {
    const sMatch = /^(\d{1,2}):(\d{2})$/.exec(String(qCfg.start || ''));
    const eMatch = /^(\d{1,2}):(\d{2})$/.exec(String(qCfg.end || ''));
    if (!sMatch || !eMatch) {
      throw new Error('Invalid quiet hours configuration');
    }
    const sMin = Number(sMatch[1]) * 60 + Number(sMatch[2]);
    const eMin = Number(eMatch[1]) * 60 + Number(eMatch[2]);
    if (sMin !== eMin) {
      let curMin = 0;
      try {
        const fmt = new Intl.DateTimeFormat('en-US', {
          timeZone: userObj.timeZone || 'UTC',
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
        });
        const parts = fmt.formatToParts(new Date(now));
        let hh = 0;
        let mm = 0;
        for (let p = 0; p < parts.length; p++) {
          if (parts[p].type === 'hour') hh = Number(parts[p].value) % 24;
          if (parts[p].type === 'minute') mm = Number(parts[p].value);
        }
        curMin = hh * 60 + mm;
      } catch (e) {
        const d = new Date(now);
        curMin = d.getUTCHours() * 60 + d.getUTCMinutes();
      }

      const inQuiet = sMin < eMin ? curMin >= sMin && curMin < eMin : curMin >= sMin || curMin < eMin;
      if (inQuiet) {
        const waitMin = curMin <= eMin ? eMin - curMin : 1440 - curMin + eMin;
        const deliverAt = now + Math.max(1, waitMin) * 60000;
        deferredItems.push({
          user: userObj,
          notifId,
          templateId,
          topic,
          priority,
          variables,
          channels: forcedChannels,
          prefs: prefsOverride,
          quiet: quietOverride,
          digest: digestOverride,
          deliverAt,
          summary: summaryText,
          extra: extraData,
        });
        const res = { status: 'deferred', deliverAt };
        historyRecords.push({ id: notifId, userId: userObj.id, status: 'deferred', timestamp: now });
        return res;
      }
    }
  }

  const dCfg = digestOverride || prefs.digest;
  if (priority !== 'urgent' && dCfg && dCfg.enabled) {
    const primary = allowedChannels[0];
    const cadence = dCfg.cadence || 'hourly';
    const interval = cadence === 'daily' ? 86400000 : cadence === 'weekly' ? 604800000 : 3600000;
    const bKey = userObj.id + ':' + primary + ':' + topic;
    let b = digestMap.get(bKey);
    if (!b) {
      b = {
        key: bKey,
        user: userObj,
        channel: primary,
        topic,
        sendAt: now + interval,
        items: [],
      };
      digestMap.set(bKey, b);
    }
    b.items.push({ notifId, templateId, summary: summaryText, enqueuedAt: now });
    if (b.items.length >= (dCfg.maxBatchSize || 20)) {
      b.sendAt = Math.min(b.sendAt, now);
    }
    const out = { status: 'batched', channel: primary, bucketKey: bKey, sendAt: b.sendAt, size: b.items.length };
    historyRecords.push({ id: notifId, userId: userObj.id, status: 'batched', timestamp: now });
    return out;
  }

  const ctx = Object.assign({ user: userObj }, variables || {});
  const attempts = [];
  for (let c = 0; c < allowedChannels.length; c++) {
    const ch = allowedChannels[c];
    const tplGroup = globalTemplates.get(templateId);
    if (!tplGroup || !tplGroup[ch]) {
      attempts.push({ ok: false, channel: ch, error: 'Missing template' });
      continue;
    }
    const tpl = tplGroup[ch];
    let payload = null;

    if (ch === 'email') {
      if (!userObj.email || String(userObj.email).indexOf('@') === -1) {
        attempts.push({ ok: false, channel: ch, error: 'Invalid email' });
        continue;
      }
      const subj = String(tpl.subject || '')
        .replace(/\{\{#if\s+([\w.]+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, kp, blk) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          return cur ? blk : '';
        })
        .replace(/\{\{\s*([\w.]+)(?:\s*\|\s*([\w:]+))?\s*\}\}/g, (_, kp, flt) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          if (cur === undefined || cur === null) return '';
          let str = String(cur);
          if (flt === 'upper') str = str.toUpperCase();
          else if (flt === 'lower') str = str.toLowerCase();
          else if (flt === 'trim') str = str.trim();
          return str;
        });

      const htmlBody = String(tpl.html || tpl.body || '')
        .replace(/\{\{#if\s+([\w.]+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, kp, blk) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          return cur ? blk : '';
        })
        .replace(/\{\{\s*([\w.]+)(?:\s*\|\s*([\w:]+))?\s*\}\}/g, (_, kp, flt) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          if (cur === undefined || cur === null) return '';
          let str = String(cur);
          if (flt === 'upper') str = str.toUpperCase();
          else if (flt === 'lower') str = str.toLowerCase();
          else if (flt === 'trim') str = str.trim();
          return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
        });

      const textBody = String(tpl.text || tpl.body || '')
        .replace(/\{\{#if\s+([\w.]+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, kp, blk) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          return cur ? blk : '';
        })
        .replace(/\{\{\s*([\w.]+)(?:\s*\|\s*([\w:]+))?\s*\}\}/g, (_, kp, flt) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          if (cur === undefined || cur === null) return '';
          let str = String(cur);
          if (flt === 'upper') str = str.toUpperCase();
          else if (flt === 'lower') str = str.toLowerCase();
          else if (flt === 'trim') str = str.trim();
          return str;
        });

      payload = { to: userObj.email, subject: subj, html: htmlBody, text: textBody, metadata: extraData || {} };
    } else if (ch === 'sms') {
      const phone = String(userObj.phone || '').trim();
      if (!/^\+?[1-9]\d{6,14}$/.test(phone)) {
        attempts.push({ ok: false, channel: ch, error: 'Invalid phone' });
        continue;
      }
      const smsText = String(tpl.body || '')
        .replace(/\{\{#if\s+([\w.]+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, kp, blk) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          return cur ? blk : '';
        })
        .replace(/\{\{\s*([\w.]+)(?:\s*\|\s*([\w:]+))?\s*\}\}/g, (_, kp, flt) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          if (cur === undefined || cur === null) return '';
          let str = String(cur);
          if (flt === 'upper') str = str.toUpperCase();
          else if (flt === 'lower') str = str.toLowerCase();
          else if (flt === 'trim') str = str.trim();
          return str;
        });
      payload = { to: phone, body: smsText, segments: Math.max(1, Math.ceil(smsText.length / 160)) };
    } else if (ch === 'push') {
      const tokens = Array.isArray(userObj.deviceTokens) ? userObj.deviceTokens.filter(Boolean) : [];
      if (tokens.length === 0) {
        attempts.push({ ok: false, channel: ch, error: 'Missing tokens' });
        continue;
      }
      const pTitle = String(tpl.title || '')
        .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, kp) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          return cur === undefined || cur === null ? '' : String(cur);
        });
      const pBody = String(tpl.body || '')
        .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, kp) => {
          const segs = kp.split('.');
          let cur = ctx;
          for (let s = 0; s < segs.length; s++) cur = cur ? cur[segs[s]] : undefined;
          return cur === undefined || cur === null ? '' : String(cur);
        });
      payload = { tokens, title: pTitle, body: pBody, unreadCount: 1, data: extraData || {} };
    }

    const sendFn = adapters[ch];
    if (!sendFn) {
      attempts.push({ ok: false, channel: ch, error: 'Missing adapter' });
      continue;
    }
    try {
      const receipt = await sendFn(payload, userObj);
      const outcome = {
        status: 'delivered',
        channel: ch,
        fallbackUsed: attempts.length > 0,
        messageId: receipt && receipt.messageId ? receipt.messageId : ch + '-' + now,
        attempts,
      };
      historyRecords.push({ id: notifId, userId: userObj.id, status: 'delivered', channel: ch, timestamp: now });
      return outcome;
    } catch (err) {
      attempts.push({ ok: false, channel: ch, error: err.message });
    }
  }

  const failedOutcome = { status: 'failed', channel: null, fallbackUsed: attempts.length > 1, attempts };
  historyRecords.push({ id: notifId, userId: userObj.id, status: 'failed', timestamp: now });
  return failedOutcome;
}
