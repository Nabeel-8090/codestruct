export class LRUCache<K = any, V = any> {
  private data: any = new Map<any, any>();
  private max: number;
  private ttl: number;
  private clock: any;
  private h = 0;
  private m = 0;
  private e = 0;

  constructor(max: number, ttl: number, clock?: any) {
    this.max = max > 0 ? max : 100;
    this.ttl = ttl > 0 ? ttl : 60000;
    this.clock = clock || (() => Date.now());
  }

  public exec(op: string, key?: K, val?: V, customTtl?: number, prune?: boolean): any {
    const t = this.clock();
    if (prune) {
      for (const k of Array.from(this.data.keys())) {
        const rec = this.data.get(k);
        if (rec && t >= rec.exp) this.data.delete(k);
      }
    }
    if (op === "get") {
      if (key !== undefined && this.data.has(key)) {
        const item = this.data.get(key);
        if (t >= item.exp) {
          this.data.delete(key);
          this.m++;
          return undefined;
        }
        this.data.delete(key);
        this.data.set(key, item);
        this.h++;
        return item.v;
      }
      this.m++;
      return undefined;
    } else if (op === "set") {
      if (key !== undefined) {
        if (this.data.has(key)) {
          this.data.delete(key);
        } else if (this.data.size >= this.max) {
          for (const k of Array.from(this.data.keys())) {
            const rec = this.data.get(k);
            if (rec && t >= rec.exp) this.data.delete(k);
          }
          if (this.data.size >= this.max) {
            const first = this.data.keys().next().value;
            if (first !== undefined) {
              this.data.delete(first);
              this.e++;
            }
          }
        }
        this.data.set(key, { v: val, exp: t + (customTtl !== undefined ? customTtl : this.ttl) });
        return true;
      }
      return false;
    } else if (op === "del") {
      return key !== undefined ? this.data.delete(key) : false;
    } else if (op === "stats") {
      return { hits: this.h, misses: this.m, evictions: this.e, size: this.data.size };
    }
    return null;
  }
}
