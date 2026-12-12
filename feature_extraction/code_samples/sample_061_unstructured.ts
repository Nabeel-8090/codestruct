export class StateMachine<TState = any, TEvent = any> {
  public current: any;
  public rules: any[];
  public log: any[] = [];

  constructor(initial: TState, rules: any[]) {
    this.current = initial;
    this.rules = rules || [];
  }

  public process(
    event: TEvent,
    ctx?: any,
    dryRun?: boolean,
    force?: boolean,
    overrideState?: any,
    tag?: string,
  ): any {
    if (force && overrideState) {
      const prev = this.current;
      if (!dryRun) {
        this.current = overrideState;
        this.log.push({ from: prev, to: overrideState, event, forced: true, tag });
      }
      return { ok: true, state: overrideState, forced: true };
    }
    let foundRule: any = null;
    let guardFailed = false;
    for (let i = 0; i < this.rules.length; i++) {
      const r = this.rules[i];
      if (r && r.from === this.current && r.event === event) {
        if (r.guard) {
          if (typeof r.guard === "function") {
            if (r.guard(ctx)) {
              foundRule = r;
              break;
            } else {
              guardFailed = true;
            }
          } else {
            foundRule = r;
            break;
          }
        } else {
          foundRule = r;
          break;
        }
      }
    }
    if (!foundRule) {
      return { ok: false, state: this.current, error: guardFailed ? "GUARD_REJECTED" : "NO_RULE" };
    }
    if (!dryRun) {
      const prev = this.current;
      this.current = foundRule.to;
      this.log.push({ from: prev, to: this.current, event, forced: false, tag });
    }
    return { ok: true, state: foundRule.to, forced: false };
  }

  public canMove(event: TEvent, ctx?: any): boolean {
    for (let i = 0; i < this.rules.length; i++) {
      const r = this.rules[i];
      if (r && r.from === this.current && r.event === event) {
        if (!r.guard || (typeof r.guard === "function" && r.guard(ctx))) {
          return true;
        }
      }
    }
    return false;
  }
}
