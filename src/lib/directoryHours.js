// One line of opening hours for a directory card, from the per-day schedule.
// Consecutive open days are collapsed ("Senin–Jumat · 08.00–16.00") and days
// with a different window are listed after it, so a card stays one short line.
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const SHORT = { Senin: 'Sen', Selasa: 'Sel', Rabu: 'Rab', Kamis: 'Kam', Jumat: 'Jum', Sabtu: 'Sab', Minggu: 'Min' };

const hm = (t) => String(t || '').slice(0, 5).replace(':', '.');

export function scheduleText(item) {
  const sched = item?.service_schedule;
  if (!sched || !Object.keys(sched).length) return item?.service_hour || '';

  const open = DAYS.filter((d) => sched[d]?.start_time && sched[d]?.end_time);
  if (!open.length) return item?.service_hour || '';

  // Group days that share the same start/end window.
  const groups = new Map();
  open.forEach((d) => {
    const key = `${hm(sched[d].start_time)}–${hm(sched[d].end_time)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(d);
  });

  return [...groups.entries()]
    .map(([hours, days]) => {
      // Collapse a run of consecutive days into a range.
      const idx = days.map((d) => DAYS.indexOf(d));
      const contiguous = idx.every((n, i) => i === 0 || n === idx[i - 1] + 1);
      const label =
        days.length > 2 && contiguous
          ? `${SHORT[days[0]]}–${SHORT[days[days.length - 1]]}`
          : days.map((d) => SHORT[d]).join(', ');
      return `${label} · ${hours}`;
    })
    .join(' · ');
}
