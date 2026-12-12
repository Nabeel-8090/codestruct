export type NotificationChannel = "email" | "sms" | "push" | "webhook";
export type DeliveryState = "queued" | "dispatched" | "delivered" | "failed" | "suppressed";
export type NotificationPriority = "low" | "normal" | "high" | "urgent";

export interface NotificationTemplate {
  readonly id: string;
  readonly channel: NotificationChannel;
  readonly subjectTemplate?: string;
  readonly bodyTemplate: string;
  readonly requiredVariables: readonly string[];
  readonly maxBodyLength?: number;
}

export interface NotificationRecipient {
  readonly recipientId: string;
  readonly address: string;
  readonly locale: string;
  readonly optedOutChannels: ReadonlySet<NotificationChannel>;
  readonly mutedUntilMs?: number;
}

export interface CompiledMessage {
  readonly templateId: string;
  readonly channel: NotificationChannel;
  readonly subject?: string;
  readonly body: string;
  readonly truncated: boolean;
  readonly missingVariables: readonly string[];
}

export interface DispatchRequest {
  readonly correlationId: string;
  readonly templateId: string;
  readonly recipient: NotificationRecipient;
  readonly variables: Readonly<Record<string, string | number | boolean>>;
  readonly priority: NotificationPriority;
  readonly requestedAtMs: number;
}

export interface DeliveryRecord {
  readonly messageId: string;
  readonly correlationId: string;
  readonly recipientId: string;
  readonly channel: NotificationChannel;
  readonly state: DeliveryState;
  readonly attempts: number;
  readonly externalId?: string;
  readonly lastError?: string;
  readonly updatedAtMs: number;
}

export interface ChannelSendResult {
  readonly ok: boolean;
  readonly externalId?: string;
  readonly error?: string;
}

export interface ChannelAdapter {
  readonly channel: NotificationChannel;
  send(recipient: NotificationRecipient, message: CompiledMessage): Promise<ChannelSendResult>;
}

export interface LedgerSummary {
  readonly total: number;
  readonly byState: Readonly<Record<DeliveryState, number>>;
  readonly byChannel: Readonly<Record<NotificationChannel, number>>;
}

const PLACEHOLDER_PATTERN = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

export class TemplateRegistry {
  private readonly templates = new Map<string, NotificationTemplate>();

  register(template: NotificationTemplate): void {
    if (!template.id.trim()) {
      throw new Error("Template id cannot be empty.");
    }
    this.templates.set(template.id, template);
  }

  get(templateId: string): NotificationTemplate {
    const found = this.templates.get(templateId);
    if (!found) {
      throw new Error(`Unknown notification template "${templateId}".`);
    }
    return found;
  }

  listByChannel(channel: NotificationChannel): NotificationTemplate[] {
    return Array.from(this.templates.values()).filter((t) => t.channel === channel);
  }
}

export class TemplateCompiler {
  compile(
    template: NotificationTemplate,
    variables: Readonly<Record<string, string | number | boolean>>,
  ): CompiledMessage {
    const missing = this.findMissingVariables(template, variables);
    const subject = template.subjectTemplate
      ? this.interpolate(template.subjectTemplate, variables)
      : undefined;
    const rawBody = this.interpolate(template.bodyTemplate, variables);
    const { text: body, truncated } = this.applyLengthLimit(rawBody, template.maxBodyLength);

    return {
      templateId: template.id,
      channel: template.channel,
      subject,
      body,
      truncated,
      missingVariables: missing,
    };
  }

  extractPlaceholders(text: string): string[] {
    const found = new Set<string>();
    const matches = text.matchAll(PLACEHOLDER_PATTERN);
    for (const match of matches) {
      if (match[1]) {
        found.add(match[1]);
      }
    }
    return Array.from(found);
  }

  private findMissingVariables(
    template: NotificationTemplate,
    variables: Readonly<Record<string, string | number | boolean>>,
  ): string[] {
    const required = new Set<string>(template.requiredVariables);
    for (const key of this.extractPlaceholders(template.bodyTemplate)) {
      required.add(key);
    }
    if (template.subjectTemplate) {
      for (const key of this.extractPlaceholders(template.subjectTemplate)) {
        required.add(key);
      }
    }
    return Array.from(required).filter((name) => variables[name] === undefined);
  }

  private interpolate(
    raw: string,
    variables: Readonly<Record<string, string | number | boolean>>,
  ): string {
    return raw.replace(PLACEHOLDER_PATTERN, (_full, key: string) => {
      const value = variables[key];
      return value === undefined ? "" : String(value);
    });
  }

  private applyLengthLimit(text: string, maxLength?: number): { text: string; truncated: boolean } {
    if (maxLength === undefined || maxLength <= 0 || text.length <= maxLength) {
      return { text, truncated: false };
    }
    if (maxLength <= 3) {
      return { text: text.slice(0, maxLength), truncated: true };
    }
    return { text: `${text.slice(0, maxLength - 3)}...`, truncated: true };
  }
}

export class DeliveryLedger {
  private readonly records = new Map<string, DeliveryRecord>();

  recordInitial(
    messageId: string,
    request: DispatchRequest,
    channel: NotificationChannel,
    state: DeliveryState,
    lastError?: string,
  ): DeliveryRecord {
    const entry: DeliveryRecord = {
      messageId,
      correlationId: request.correlationId,
      recipientId: request.recipient.recipientId,
      channel,
      state,
      attempts: state === "suppressed" ? 0 : 1,
      lastError,
      updatedAtMs: request.requestedAtMs,
    };
    this.records.set(messageId, entry);
    return entry;
  }

  updateState(
    messageId: string,
    nextState: DeliveryState,
    updatedAtMs: number,
    details?: { readonly externalId?: string; readonly error?: string; readonly incrementAttempt?: boolean },
  ): DeliveryRecord {
    const current = this.records.get(messageId);
    if (!current) {
      throw new Error(`Delivery record "${messageId}" does not exist.`);
    }
    const updated: DeliveryRecord = {
      ...current,
      state: nextState,
      attempts: details?.incrementAttempt ? current.attempts + 1 : current.attempts,
      externalId: details?.externalId ?? current.externalId,
      lastError: details?.error,
      updatedAtMs,
    };
    this.records.set(messageId, updated);
    return updated;
  }

  get(messageId: string): DeliveryRecord | undefined {
    return this.records.get(messageId);
  }

  listFailed(): DeliveryRecord[] {
    return Array.from(this.records.values()).filter((r) => r.state === "failed");
  }

  summarize(): LedgerSummary {
    const byState: Record<DeliveryState, number> = {
      queued: 0,
      dispatched: 0,
      delivered: 0,
      failed: 0,
      suppressed: 0,
    };
    const byChannel: Record<NotificationChannel, number> = {
      email: 0,
      sms: 0,
      push: 0,
      webhook: 0,
    };
    for (const record of this.records.values()) {
      byState[record.state] += 1;
      byChannel[record.channel] += 1;
    }
    return {
      total: this.records.size,
      byState,
      byChannel,
    };
  }
}

export class NotificationDispatcher {
  private sequence = 0;
  private readonly adapters = new Map<NotificationChannel, ChannelAdapter>();

  constructor(
    private readonly registry: TemplateRegistry,
    private readonly compiler: TemplateCompiler,
    private readonly ledger: DeliveryLedger,
  ) {}

  registerAdapter(adapter: ChannelAdapter): void {
    this.adapters.set(adapter.channel, adapter);
  }

  async dispatch(request: DispatchRequest): Promise<DeliveryRecord> {
    const template = this.registry.get(request.templateId);
    const messageId = this.nextMessageId(request.correlationId);

    const suppressionReason = this.checkSuppression(request, template.channel);
    if (suppressionReason) {
      return this.ledger.recordInitial(
        messageId,
        request,
        template.channel,
        "suppressed",
        suppressionReason,
      );
    }

    const compiled = this.compiler.compile(template, request.variables);
    if (compiled.missingVariables.length > 0) {
      return this.ledger.recordInitial(
        messageId,
        request,
        template.channel,
        "failed",
        `Missing required variables: ${compiled.missingVariables.join(", ")}`,
      );
    }

    const adapter = this.adapters.get(template.channel);
    if (!adapter) {
      return this.ledger.recordInitial(
        messageId,
        request,
        template.channel,
        "failed",
        `No adapter registered for channel "${template.channel}".`,
      );
    }

    this.ledger.recordInitial(messageId, request, template.channel, "queued");
    return this.executeSend(messageId, adapter, request.recipient, compiled, request.requestedAtMs);
  }

  async dispatchBatch(requests: readonly DispatchRequest[]): Promise<DeliveryRecord[]> {
    return Promise.all(requests.map((req) => this.dispatch(req)));
  }

  private async executeSend(
    messageId: string,
    adapter: ChannelAdapter,
    recipient: NotificationRecipient,
    compiled: CompiledMessage,
    timestampMs: number,
  ): Promise<DeliveryRecord> {
    try {
      const result = await adapter.send(recipient, compiled);
      if (result.ok) {
        return this.ledger.updateState(messageId, "dispatched", timestampMs, {
          externalId: result.externalId,
        });
      }
      return this.ledger.updateState(messageId, "failed", timestampMs, {
        error: result.error ?? "Adapter returned unsuccessful status.",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return this.ledger.updateState(messageId, "failed", timestampMs, { error: message });
    }
  }

  private checkSuppression(request: DispatchRequest, channel: NotificationChannel): string | null {
    if (request.recipient.optedOutChannels.has(channel)) {
      return `Recipient opted out of "${channel}" notifications.`;
    }
    const mutedUntil = request.recipient.mutedUntilMs;
    if (
      mutedUntil !== undefined &&
      request.requestedAtMs < mutedUntil &&
      request.priority !== "urgent"
    ) {
      return "Recipient has muted notifications during this window.";
    }
    return null;
  }

  private nextMessageId(correlationId: string): string {
    this.sequence += 1;
    return `${correlationId}:${this.sequence}`;
  }
}
