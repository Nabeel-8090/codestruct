export interface AnyTemplate {
  id: string;
  channel: any;
  subject?: any;
  body: any;
  reqVars?: any[];
  maxLen?: any;
  meta?: any;
}

export interface AnyRecipient {
  id: any;
  addr: any;
  locale?: any;
  optOuts?: any;
  muteUntil?: any;
  prefs?: any;
  legacyPhone?: any;
  webhookSecret?: any;
}

export class NotificationEngine {
  public templates: Record<string, any> = {};
  public adapters: Record<string, any> = {};
  public ledger: any[] = [];
  public seq = 0;

  public addTemplate(tpl: AnyTemplate): void {
    if (tpl && tpl.id) {
      this.templates[tpl.id] = tpl;
    }
  }

  public addAdapter(channel: string, handler: any): void {
    this.adapters[channel] = handler;
  }

  public previewTemplate(templateId: string, vars: any): any {
    const tpl = this.templates[templateId];
    if (!tpl) {
      return { ok: false, error: "Template missing" };
    }
    const missing: string[] = [];
    const reqList = Array.isArray(tpl.reqVars) ? tpl.reqVars : [];
    for (let i = 0; i < reqList.length; i++) {
      if (!vars || vars[reqList[i]] === undefined) {
        missing.push(reqList[i]);
      }
    }
    let bodyText = String(tpl.body || "");
    const re = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(bodyText)) !== null) {
      if (!vars || vars[m[1]] === undefined) {
        if (missing.indexOf(m[1]) === -1) missing.push(m[1]);
      }
    }
    bodyText = bodyText.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_a, k) => {
      return vars && vars[k] !== undefined ? String(vars[k]) : "";
    });
    let subj = tpl.subject ? String(tpl.subject) : "";
    if (subj) {
      subj = subj.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_a, k) => {
        return vars && vars[k] !== undefined ? String(vars[k]) : "";
      });
    }
    let truncated = false;
    if (tpl.maxLen && bodyText.length > tpl.maxLen) {
      bodyText = bodyText.slice(0, tpl.maxLen - 3) + "...";
      truncated = true;
    }
    return { ok: missing.length === 0, subject: subj, body: bodyText, truncated, missing };
  }

  public async compileAndSend(
    correlationId: string,
    templateId: string,
    recipient: AnyRecipient,
    vars: any,
    priority: any,
    nowMs: number,
    maxRetries: number,
    forceSend: boolean,
    dryRun: boolean,
  ): Promise<any> {
    this.seq += 1;
    const msgId = correlationId + ":" + String(this.seq);
    const tpl = this.templates[templateId];
    if (!tpl) {
      const rec = {
        messageId: msgId,
        correlationId,
        recipientId: recipient ? recipient.id : "unknown",
        channel: "unknown",
        state: "failed",
        attempts: 0,
        lastError: "Template not found",
        updatedAtMs: nowMs,
      };
      this.ledger.push(rec);
      return rec;
    }

    if (!forceSend && recipient) {
      if (Array.isArray(recipient.optOuts) && recipient.optOuts.indexOf(tpl.channel) !== -1) {
        const rec = {
          messageId: msgId,
          correlationId,
          recipientId: recipient.id,
          channel: tpl.channel,
          state: "suppressed",
          attempts: 0,
          lastError: "Opted out",
          updatedAtMs: nowMs,
        };
        this.ledger.push(rec);
        return rec;
      }
      if (recipient.muteUntil && nowMs < recipient.muteUntil && priority !== "urgent") {
        const rec = {
          messageId: msgId,
          correlationId,
          recipientId: recipient.id,
          channel: tpl.channel,
          state: "suppressed",
          attempts: 0,
          lastError: "Muted",
          updatedAtMs: nowMs,
        };
        this.ledger.push(rec);
        return rec;
      }
    }

    const missing: string[] = [];
    const reqList = Array.isArray(tpl.reqVars) ? tpl.reqVars : [];
    for (let i = 0; i < reqList.length; i++) {
      if (!vars || vars[reqList[i]] === undefined) {
        missing.push(reqList[i]);
      }
    }
    let bodyOut = String(tpl.body || "");
    const re2 = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
    let match2: RegExpExecArray | null;
    while ((match2 = re2.exec(bodyOut)) !== null) {
      if (!vars || vars[match2[1]] === undefined) {
        if (missing.indexOf(match2[1]) === -1) missing.push(match2[1]);
      }
    }
    if (missing.length > 0) {
      const rec = {
        messageId: msgId,
        correlationId,
        recipientId: recipient.id,
        channel: tpl.channel,
        state: "failed",
        attempts: 1,
        lastError: "Missing vars: " + missing.join(", "),
        updatedAtMs: nowMs,
      };
      this.ledger.push(rec);
      return rec;
    }

    bodyOut = bodyOut.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_a, k) => {
      return vars && vars[k] !== undefined ? String(vars[k]) : "";
    });
    let subjOut = tpl.subject ? String(tpl.subject) : "";
    if (subjOut) {
      subjOut = subjOut.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_a, k) => {
        return vars && vars[k] !== undefined ? String(vars[k]) : "";
      });
    }

    if (tpl.channel === "sms") {
      const limit = tpl.maxLen || 160;
      if (bodyOut.length > limit) {
        bodyOut = bodyOut.slice(0, limit - 3) + "...";
      }
    } else if (tpl.channel === "push") {
      const limit = tpl.maxLen || 240;
      if (bodyOut.length > limit) {
        bodyOut = bodyOut.slice(0, limit - 3) + "...";
      }
    } else if (tpl.maxLen && bodyOut.length > tpl.maxLen) {
      bodyOut = bodyOut.slice(0, tpl.maxLen - 3) + "...";
    }

    if (dryRun) {
      return {
        messageId: msgId,
        correlationId,
        recipientId: recipient.id,
        channel: tpl.channel,
        state: "queued",
        attempts: 0,
        preview: { subject: subjOut, body: bodyOut },
        updatedAtMs: nowMs,
      };
    }

    const adapter = this.adapters[tpl.channel];
    if (!adapter) {
      const rec = {
        messageId: msgId,
        correlationId,
        recipientId: recipient.id,
        channel: tpl.channel,
        state: "failed",
        attempts: 1,
        lastError: "Missing adapter",
        updatedAtMs: nowMs,
      };
      this.ledger.push(rec);
      return rec;
    }

    let attempts = 0;
    const allowedAttempts = maxRetries > 0 ? maxRetries + 1 : 1;
    let lastErr: any = undefined;
    while (attempts < allowedAttempts) {
      attempts += 1;
      try {
        const res = await adapter(recipient, { subject: subjOut, body: bodyOut, channel: tpl.channel });
        if (res && res.ok) {
          const rec = {
            messageId: msgId,
            correlationId,
            recipientId: recipient.id,
            channel: tpl.channel,
            state: "dispatched",
            attempts,
            externalId: res.externalId,
            updatedAtMs: nowMs,
          };
          this.ledger.push(rec);
          return rec;
        }
        lastErr = res && res.error ? res.error : "Send failed";
      } catch (e: any) {
        lastErr = e && e.message ? e.message : String(e);
      }
    }

    const failedRec = {
      messageId: msgId,
      correlationId,
      recipientId: recipient.id,
      channel: tpl.channel,
      state: "failed",
      attempts,
      lastError: lastErr,
      updatedAtMs: nowMs,
    };
    this.ledger.push(failedRec);
    return failedRec;
  }

  public async sendBatch(items: any[], nowMs: number): Promise<any[]> {
    const results: any[] = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      results.push(
        await this.compileAndSend(
          it.correlationId,
          it.templateId,
          it.recipient,
          it.variables,
          it.priority || "normal",
          nowMs,
          it.retries || 0,
          Boolean(it.force),
          Boolean(it.dryRun),
        ),
      );
    }
    return results;
  }

  public getStats(): any {
    const counts: Record<string, number> = {
      queued: 0,
      dispatched: 0,
      delivered: 0,
      failed: 0,
      suppressed: 0,
    };
    const channels: Record<string, number> = { email: 0, sms: 0, push: 0, webhook: 0 };
    for (let i = 0; i < this.ledger.length; i++) {
      const r = this.ledger[i];
      counts[r.state] = (counts[r.state] || 0) + 1;
      channels[r.channel] = (channels[r.channel] || 0) + 1;
    }
    return { total: this.ledger.length, byState: counts, byChannel: channels };
  }
}
