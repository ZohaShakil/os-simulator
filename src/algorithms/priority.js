import { summarize } from './metrics';

export function priority(processes) {
  const pending = processes.map((p) => ({ ...p }));
  const gantt = [];
  let time = 0;

  while (pending.length) {
    const ready = pending.filter((p) => p.arrival <= time);

    if (!ready.length) {
      const next = Math.min(...pending.map((p) => p.arrival));
      gantt.push({ pid: 'Idle', start: time, end: next });
      time = next;
      continue;
    }

    ready.sort(
      (a, b) => a.priority - b.priority || a.arrival - b.arrival
    );
    const p = ready[0];
    gantt.push({ pid: p.pid, start: time, end: time + p.burst });
    time += p.burst;
    pending.splice(pending.indexOf(p), 1);
  }

  return summarize(processes, gantt);
}
