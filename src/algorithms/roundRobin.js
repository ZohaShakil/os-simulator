import { summarize } from './metrics';

export function roundRobin(processes, quantum = 2) {
  const remaining = Object.fromEntries(processes.map((p) => [p.pid, p.burst]));
  const sorted = [...processes].sort((a, b) => a.arrival - b.arrival);
  const gantt = [];
  const queue = [];
  let time = 0;
  let next = 0; // The next process in sorted order that has not entered the queue yet

  const enqueueArrived = () => {
    while (next < sorted.length && sorted[next].arrival <= time) {
      queue.push(sorted[next].pid);
      next++;
    }
  };

  enqueueArrived();

  while (queue.length || next < sorted.length) {
    if (!queue.length) {
      // CPU is idle and waiting for the next process
      const t = sorted[next].arrival;
      gantt.push({ pid: 'Idle', start: time, end: t });
      time = t;
      enqueueArrived();
      continue;
    }

    const pid = queue.shift();
    const run = Math.min(quantum, remaining[pid]);
    gantt.push({ pid, start: time, end: time + run });
    time += run;
    remaining[pid] -= run;

    // First add newly arrived processes to the queue, then add the unfinished process again
    enqueueArrived();
    if (remaining[pid] > 0) queue.push(pid);
  }

  return summarize(processes, gantt);
}
