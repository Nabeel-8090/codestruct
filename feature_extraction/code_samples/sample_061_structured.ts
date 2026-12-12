export interface TransitionRule<TState extends string, TEvent extends string, TContext = unknown> {
  readonly from: TState;
  readonly event: TEvent;
  readonly to: TState;
  readonly guard?: (context: TContext) => boolean;
}

export type TransitionOutcome<TState extends string> =
  | { readonly allowed: true; readonly nextState: TState }
  | { readonly allowed: false; readonly reason: string };

export class StateMachine<TState extends string, TEvent extends string, TContext = undefined> {
  private currentState: TState;
  private readonly ruleIndex: Map<string, TransitionRule<TState, TEvent, TContext>[]>;

  constructor(initialState: TState, rules: readonly TransitionRule<TState, TEvent, TContext>[]) {
    this.currentState = initialState;
    this.ruleIndex = new Map();
    for (const rule of rules) {
      const key = `${rule.from}::${rule.event}`;
      const bucket = this.ruleIndex.get(key) ?? [];
      bucket.push(rule);
      this.ruleIndex.set(key, bucket);
    }
  }

  get state(): TState {
    return this.currentState;
  }

  validate(event: TEvent, context: TContext): TransitionOutcome<TState> {
    const candidates = this.ruleIndex.get(`${this.currentState}::${event}`);
    if (!candidates || candidates.length === 0) {
      return {
        allowed: false,
        reason: `No transition defined from "${this.currentState}" on "${event}"`,
      };
    }

    const matched = candidates.find((rule) => !rule.guard || rule.guard(context));
    if (!matched) {
      return {
        allowed: false,
        reason: `Guard rejected transition from "${this.currentState}" on "${event}"`,
      };
    }

    return { allowed: true, nextState: matched.to };
  }

  dispatch(event: TEvent, context: TContext): TransitionOutcome<TState> {
    const outcome = this.validate(event, context);
    if (outcome.allowed) {
      this.currentState = outcome.nextState;
    }
    return outcome;
  }

  availableEvents(): TEvent[] {
    const prefix = `${this.currentState}::`;
    const events = new Set<TEvent>();
    for (const [key, rules] of this.ruleIndex.entries()) {
      if (key.startsWith(prefix)) {
        rules.forEach((rule) => events.add(rule.event));
      }
    }
    return Array.from(events);
  }
}
