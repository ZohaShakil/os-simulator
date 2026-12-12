export function summarize(processes, gantt) {
  const results = processes.map((p) => {
    const slots = gantt.filter((g) => g.pid === p.pid);
    const firstStart = Math.min(...slots.map((s) => s.start));
    const completion = Math.max(...slots.map((s) => s.end));
    const turnaround = completion - p.arrival;
    return {
      pid: p.pid,
      arrival: p.arrival,
      burst: p.burst,
      completion,
      turnaround,
      waiting: turnaround - p.burst,
      response: firstStart - p.arrival,
    };
  });

  const n = results.length;
  const avg = (key) => (n ? results.reduce((s, r) => s + r[key], 0) / n : 0);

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
