export function searchClinicAvailability(practitioners, shifts, bookings, timeOffs, date, specialty, durationMins, bufferMins, stepMins, preferredDocId, periodPref, maxCount) {
  const results = [];
  const dur = durationMins || 30;
  const buf = bufferMins !== undefined ? bufferMins : 10;
  const step = stepMins || 15;
  const cap = maxCount || 25;

  for (let i = 0; i < practitioners.length; i++) {
    const doc = practitioners[i];
    if (doc.active === false) continue;
    if (specialty && doc.specialty !== specialty) continue;
    if (preferredDocId && doc.id !== preferredDocId) continue;

    for (let j = 0; j < shifts.length; j++) {
      const sh = shifts[j];
      if (sh.practitionerId !== doc.id || sh.date !== date) continue;

      const sParts = sh.startTime.split(':');
      const eParts = sh.endTime.split(':');
      const shiftStart = Number(sParts[0]) * 60 + Number(sParts[1]);
      const shiftEnd = Number(eParts[0]) * 60 + Number(eParts[1]);

      const blocked = [];
      for (let b = 0; b < bookings.length; b++) {
        const bk = bookings[b];
        if (bk.practitionerId === doc.id && bk.date === date && bk.status !== 'cancelled') {
          const bs = bk.startTime.split(':');
          const be = bk.endTime.split(':');
          let bStart = Number(bs[0]) * 60 + Number(bs[1]) - buf;
          let bEnd = Number(be[0]) * 60 + Number(be[1]) + buf;
          if (bStart < 0) bStart = 0;
          if (bEnd > 1440) bEnd = 1440;
          blocked.push([bStart, bEnd]);
        }
      }
      for (let l = 0; l < timeOffs.length; l++) {
        const lv = timeOffs[l];
        if (lv.practitionerId === doc.id && lv.date === date) {
          const ls = lv.startTime.split(':');
          const le = lv.endTime.split(':');
          blocked.push([Number(ls[0]) * 60 + Number(ls[1]), Number(le[0]) * 60 + Number(le[1])]);
        }
      }

      blocked.sort((a, b) => a[0] - b[0]);
      const merged = [];
      for (let k = 0; k < blocked.length; k++) {
        if (merged.length === 0) {
          merged.push([blocked[k][0], blocked[k][1]]);
        } else {
          const prev = merged[merged.length - 1];
          if (blocked[k][0] <= prev[1]) {
            if (blocked[k][1] > prev[1]) prev[1] = blocked[k][1];
          } else {
            merged.push([blocked[k][0], blocked[k][1]]);
          }
        }
      }

      let t = shiftStart;
      while (t + dur <= shiftEnd) {
        let overlaps = false;
        for (let m = 0; m < merged.length; m++) {
          if (t < merged[m][1] && t + dur > merged[m][0]) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          let periodOk = true;
          if (periodPref === 'morning' && t >= 720) periodOk = false;
          else if (periodPref === 'afternoon' && (t < 720 || t >= 1020)) periodOk = false;
          else if (periodPref === 'evening' && t < 1020) periodOk = false;

          if (periodOk) {
            const shH = Math.floor(t / 60);
            const shM = t % 60;
            const ehH = Math.floor((t + dur) / 60);
            const ehM = (t + dur) % 60;
            results.push({
              practitionerId: doc.id,
              practitionerName: doc.name,
              specialty: doc.specialty,
              startTime: (shH < 10 ? '0' + shH : '' + shH) + ':' + (shM < 10 ? '0' + shM : '' + shM),
              endTime: (ehH < 10 ? '0' + ehH : '' + ehH) + ':' + (ehM < 10 ? '0' + ehM : '' + ehM),
              _sortKey: t,
            });
          }
        }
        t += step;
      }
    }
  }

  for (let i = 0; i < results.length; i++) {
    for (let j = i + 1; j < results.length; j++) {
      if (results[j]._sortKey < results[i]._sortKey || (results[j]._sortKey === results[i]._sortKey && results[j].practitionerName < results[i].practitionerName)) {
        const tmp = results[i];
        results[i] = results[j];
        results[j] = tmp;
      }
    }
  }

  const trimmed = [];
  for (let i = 0; i < results.length && i < cap; i++) {
    trimmed.push({
      practitionerId: results[i].practitionerId,
      practitionerName: results[i].practitionerName,
      specialty: results[i].specialty,
      startTime: results[i].startTime,
      endTime: results[i].endTime,
    });
  }
  return trimmed;
}
