export function fcfs(processes) {
  // arrival time ke hisaab se sort (original ko change nahi karte)
  const sorted = [...processes].sort((a, b) => a.arrival - b.arrival);

  let time = 0;
  const gantt = [];
  const results = [];

  for (const p of sorted) {
    // agar CPU idle hai to time aage barha do
    if (time < p.arrival) {
      gantt.push({ pid: 'Idle', start: time, end: p.arrival });
      time = p.arrival;
    }

    const start = time;
    const end = start + p.burst;
    gantt.push({ pid: p.pid, start, end });

    const tat = end - p.arrival;
    results.push({
      pid: p.pid,
      arrival: p.arrival,
      burst: p.burst,
      completion: end,
      turnaround: tat,
      waiting: tat - p.burst,
      response: start - p.arrival,
    });

    time = end;
  }

  const n = results.length;
  const avg = (key) =>
    n ? results.reduce((s, r) => s + r[key], 0) / n : 0;

  return {
    gantt,
    results,
    averages: {
      waiting: avg('waiting'),
      turnaround: avg('turnaround'),
      response: avg('response'),
    },
  };
}
