export function dispatchBusOperation(busState, op, name, fn, data, isOnce, errCb, extraOpts) {
  if (!busState.map) {
    busState.map = {};
    busState.errors = [];
  }
  if (op === "sub" || op === "on" || op === "once") {
    if (typeof name !== "string" || name.length === 0) throw new TypeError("Name required");
    if (typeof fn !== "function") throw new TypeError("Callback required");
    if (!busState.map[name]) busState.map[name] = [];
    var flag = op === "once" ? true : Boolean(isOnce);
    busState.map[name].push({ cb: fn, once: flag, tag: extraOpts && extraOpts.tag ? extraOpts.tag : null });
    return true;
  } else if (op === "unsub" || op === "off") {
    if (busState.map[name]) {
      var nextList = [];
      var found = false;
      for (var i = 0; i < busState.map[name].length; i++) {
        if (busState.map[name][i].cb === fn) found = true;
        else nextList.push(busState.map[name][i]);
      }
      if (nextList.length === 0) delete busState.map[name];
      else busState.map[name] = nextList;
      return found;
    }
    return false;
  } else if (op === "emit") {
    var results = [];
    var keys = Object.keys(busState.map);
    for (var k = 0; k < keys.length; k++) {
      var pat = keys[k];
      var matched = pat === "*" || pat === name || (pat.length > 2 && pat.slice(-2) === ".*" && name.indexOf(pat.slice(0, -1)) === 0);
      if (matched) {
        var copy = busState.map[pat].slice();
        for (var j = 0; j < copy.length; j++) {
          var item = copy[j];
          if (item.once) {
            var keep = [];
            for (var m = 0; m < busState.map[pat].length; m++) {
              if (busState.map[pat][m] !== item) keep.push(busState.map[pat][m]);
            }
            if (keep.length === 0) delete busState.map[pat];
            else busState.map[pat] = keep;
          }
          try {
            item.cb(data, name);
            results.push({ ok: true });
          } catch (e) {
            busState.errors.push({ event: name, error: e });
            if (typeof errCb === "function") errCb(e, name);
            results.push({ ok: false, error: e });
          }
        }
      }
    }
    return results;
  }
  return null;
}
