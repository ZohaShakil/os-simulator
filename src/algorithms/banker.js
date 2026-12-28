// Safety algorithm: returns the safe sequence, a text explanation and a
// structured trace (Work before and after each step) for the UI
export function safetyCheck(allocation, max, available) {
  const n = allocation.length;
  const m = available.length;

  const need = max.map((row, i) => row.map((v, j) => v - allocation[i][j]));
  const work = [...available];
  const finish = Array(n).fill(false);
  const sequence = [];
  const steps = [];
  const trace = [];

  const fits = (i) => need[i].every((v, j) => v <= work[j]);

  let progress = true;
  while (progress) {
    progress = false;
    for (let i = 0; i < n; i++) {
      if (!finish[i] && fits(i)) {
        const before = [...work];
        for (let j = 0; j < m; j++) work[j] += allocation[i][j];
        const after = [...work];

        steps.push(
          `P${i}: Need [${need[i]}] <= Work [${before}], so P${i} can run. ` +
            `After it finishes, Work = [${after}]`
        );
        trace.push({ pid: `P${i}`, need: [...need[i]], before, after });

        finish[i] = true;
        sequence.push(`P${i}`);
        progress = true;
      }
    }
  }

  const safe = finish.every(Boolean);
  const stuck = finish.map((f, i) => (f ? null : `P${i}`)).filter(Boolean);
  if (!safe) {
    steps.push(`${stuck.join(', ')} cannot proceed (Need > Work), so the state is unsafe.`);
  }

  return { safe, sequence, steps, need, trace, stuck };
}

// Resource request: validate, pretend to allocate, then run the safety check
export function requestResources(allocation, max, available, pid, request) {
  const need = max.map((row, i) => row.map((v, j) => v - allocation[i][j]));

  if (request.some((r, j) => r > need[pid][j])) {
    return { granted: false, reason: `P${pid} requested more than its maximum claim.` };
  }
  if (request.some((r, j) => r > available[j])) {
    return { granted: false, reason: `Resources are not available right now, so P${pid} must wait.` };
  }

  const newAlloc = allocation.map((row, i) =>
    i === pid ? row.map((v, j) => v + request[j]) : [...row]
  );
  const newAvail = available.map((v, j) => v - request[j]);
  const result = safetyCheck(newAlloc, max, newAvail);

  return result.safe
    ? { granted: true, reason: `Request can be granted. Safe sequence: ${result.sequence.join(' → ')}`, result }
    : { granted: false, reason: 'Granting this request would leave the system in an unsafe state, so it is denied.', result };
}
