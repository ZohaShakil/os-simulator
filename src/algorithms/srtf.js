import { summarize } from './metrics';

export function srtf(processes) {
  const remaining = Object.fromEntries(processes.map((p) => [p.pid, p.burst]));
  const gantt = [];
  let time = 0;
  let done = 0;

  while (done < processes.length) {
    const ready = processes.filter(
      (p) => p.arrival <= time && remaining[p.pid] > 0
    );

    let pid = 'Idle';
    if (ready.length) {
      ready.sort(
        (a, b) => remaining[a.pid] - remaining[b.pid] || a.arrival - b.arrival
      );
      pid = ready[0].pid;
    }

    // If the same process runs continuously, extend the existing block
    const last = gantt[gantt.length - 1];
    if (last && last.pid === pid) last.end = time + 1;
    else gantt.push({ pid, start: time, end: time + 1 });

    if (pid !== 'Idle') {
      remaining[pid]--;
      if (remaining[pid] === 0) done++;
    }
    time++;
  }

  return summarize(processes, gantt);
}
