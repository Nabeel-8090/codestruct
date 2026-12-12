export function parseAndRebuildQuery(q, mode, extraDefaults) {
  const out = {};
  if (q && typeof q === 'string') {
    let s = q;
    if (s.charAt(0) === '?') s = s.slice(1);
    const chunks = s.split('&');
    for (let i = 0; i < chunks.length; i++) {
      if (chunks[i] !== '') {
        const idx = chunks[i].indexOf('=');
        let k = idx >= 0 ? chunks[i].slice(0, idx) : chunks[i];
        let v = idx >= 0 ? chunks[i].slice(idx + 1) : '';
        k = decodeURIComponent(k.replace(/\+/g, ' '));
        if (k) {
          const b1 = k.indexOf('[');
          if (b1 > 0 && k.charAt(k.length - 1) === ']') {
            const f = k.slice(0, b1);
            const op = k.slice(b1 + 1, k.length - 1);
            if (op === '') {
              const vs = v.indexOf(',') !== -1 ? v.split(',') : [v];
              if (!Array.isArray(out[f])) out[f] = [];
              for (let j = 0; j < vs.length; j++) {
                const dv = decodeURIComponent(vs[j].replace(/\+/g, ' '));
                out[f].push(dv === 'true' ? true : dv === 'false' ? false : dv !== '' && !isNaN(Number(dv)) ? Number(dv) : dv);
              }
            } else if (op === 'gt' || op === 'gte' || op === 'lt' || op === 'lte' || op === 'eq' || op === 'ne') {
              const dv = decodeURIComponent(v.replace(/\+/g, ' '));
              const cv = dv === 'true' ? true : dv === 'false' ? false : dv !== '' && !isNaN(Number(dv)) ? Number(dv) : dv;
              if (typeof out[f] !== 'object' || out[f] === null || Array.isArray(out[f])) out[f] = {};
              out[f][op] = cv;
            } else {
              const dv = decodeURIComponent(v.replace(/\+/g, ' '));
              out[k] = dv === 'true' ? true : dv === 'false' ? false : dv !== '' && !isNaN(Number(dv)) ? Number(dv) : dv;
            }
          } else {
            const vs = v.indexOf(',') !== -1 ? v.split(',') : [v];
            for (let j = 0; j < vs.length; j++) {
              const dv = decodeURIComponent(vs[j].replace(/\+/g, ' '));
              const cv = dv === 'true' ? true : dv === 'false' ? false : dv !== '' && !isNaN(Number(dv)) ? Number(dv) : dv;
              if (k in out) {
                if (!Array.isArray(out[k])) out[k] = [out[k]];
                out[k].push(cv);
              } else {
                out[k] = vs.length > 1 ? [cv] : cv;
              }
            }
          }
        }
      }
    }
  }
  if (extraDefaults) {
    for (const dk of Object.keys(extraDefaults)) {
      if (!(dk in out)) out[dk] = extraDefaults[dk];
    }
  }
  if (mode === 'serialize') {
    const res = [];
    for (const fk of Object.keys(out)) {
      const fv = out[fk];
      if (fv !== undefined && fv !== null) {
        if (Array.isArray(fv)) {
          for (let i = 0; i < fv.length; i++) res.push(encodeURIComponent(fk + '[]') + '=' + encodeURIComponent(String(fv[i])));
        } else if (typeof fv === 'object') {
          for (const ok of Object.keys(fv)) res.push(encodeURIComponent(fk + '[' + ok + ']') + '=' + encodeURIComponent(String(fv[ok])));
        } else {
          res.push(encodeURIComponent(fk) + '=' + encodeURIComponent(String(fv)));
        }
      }
    }
    return res.join('&');
  }
  return out;
}
