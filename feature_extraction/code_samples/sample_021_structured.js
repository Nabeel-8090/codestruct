/**
 * Event bus supporting hierarchical namespaces, one-time listeners, and isolated error handling.
 */
export class NamespacedEventBus {
  constructor(onError = null) {
    this.channels = new Map();
    this.onError = typeof onError === "function" ? onError : null;
  }

  on(pattern, listener) {
    return this.#register(pattern, listener, false);
  }

  once(pattern, listener) {
    return this.#register(pattern, listener, true);
  }

  off(pattern, listener) {
    const entries = this.channels.get(pattern);
    if (!entries) return false;

    const remaining = entries.filter((entry) => entry.listener !== listener);
    if (remaining.length === entries.length) return false;

    if (remaining.length === 0) {
      this.channels.delete(pattern);
    } else {
      this.channels.set(pattern, remaining);
    }
    return true;
  }

  emit(eventName, payload) {
    const deliveries = [];
    for (const [pattern, entries] of this.channels.entries()) {
      if (!matchesPattern(pattern, eventName)) continue;

      const snapshot = [...entries];
      for (const entry of snapshot) {
        if (entry.once) {
          this.off(pattern, entry.listener);
        }
        deliveries.push(this.#deliver(entry.listener, eventName, payload));
      }
    }
    return deliveries;
  }

  #register(pattern, listener, once) {
    if (typeof pattern !== "string" || pattern.length === 0) {
      throw new TypeError("Event pattern must be a non-empty string.");
    }
    if (typeof listener !== "function") {
      throw new TypeError("Listener must be a function.");
    }

    const entries = this.channels.get(pattern) ?? [];
    entries.push({ listener, once });
    this.channels.set(pattern, entries);
    return () => this.off(pattern, listener);
  }

  #deliver(listener, eventName, payload) {
    try {
      listener(payload, eventName);
      return { ok: true };
    } catch (error) {
      if (this.onError) {
        this.onError(error, eventName);
      }
      return { ok: false, error };
    }
  }
}

function matchesPattern(pattern, eventName) {
  if (pattern === "*" || pattern === eventName) return true;
  if (!pattern.endsWith(".*")) return false;
  const prefix = pattern.slice(0, -1);
  return eventName.startsWith(prefix);
}
