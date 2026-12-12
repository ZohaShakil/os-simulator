// Safety algorithm: checks whether the system is in a safe state
// Returns the safe sequence and an explanation of each step
export function safetyCheck(allocation, max, available) {
  const n = allocation.length;
  const m = available.length;

  // Calculate the remaining resources needed by each process
  const need = max.map((row, i) => row.map((v, j) => v - allocation[i][j]));

  // Create a copy of currently available resources
  const work = [...available];

  // Track whether each process has finished
  const finish = Array(n).fill(false);

  const sequence = [];
  const steps = [];

  // Check whether the process can execute with available resources
  const fits = (i) => need[i].every((v, j) => v <= work[j]);

  let progress = true;

  // Repeat until no more processes can execute
  while (progress) {
    progress = false;

    for (let i = 0; i < n; i++) {
      if (!finish[i] && fits(i)) {

        // Explain why the process can execute
        steps.push(
          `P${i}: Need [${need[i]}] <= Work [${work}], so P${i} can run. ` +
            `After it finishes, Work = [${work.map((w, j) => w + allocation[i][j])}]`
        );

        // Release the resources allocated to the completed process
        for (let j = 0; j < m; j++) work[j] += allocation[i][j];

        finish[i] = true;
        sequence.push(`P${i}`);
        progress = true;
      }
    }
  }

  // Check whether all processes have finished
  const safe = finish.every(Boolean);

  if (!safe) {

    // Find processes that cannot finish
    const stuck = finish.map((f, i) => (f ? null : `P${i}`)).filter(Boolean);

    steps.push(`${stuck.join(', ')} cannot proceed (Need > Work), so the state is unsafe.`);
  }

  return { safe, sequence, steps, need };
}


// Resource request: checks a request before allocating resources
// Temporarily allocates resources and then checks system safety
export function requestResources(allocation, max, available, pid, request) {

  // Calculate the remaining resources needed by each process
  const need = max.map((row, i) => row.map((v, j) => v - allocation[i][j]));

  // Check whether the request exceeds the process's remaining need
  if (request.some((r, j) => r > need[pid][j])) {
    return { granted: false, reason: `P${pid} requested more than its maximum claim.` };
  }

  // Check whether the requested resources are currently available
  if (request.some((r, j) => r > available[j])) {
    return { granted: false, reason: `Resources are not available right now, so P${pid} must wait.` };
  }

  // Create a new allocation with the requested resources
  const newAlloc = allocation.map((row, i) =>
    i === pid ? row.map((v, j) => v + request[j]) : [...row]
  );

  // Update the available resources
  const newAvail = available.map((v, j) => v - request[j]);

  // Check whether the new allocation keeps the system safe
  const result = safetyCheck(newAlloc, max, newAvail);

  // Grant the request only if the system remains in a safe state
  return result.safe
    ? { granted: true, reason: `Request can be granted. Safe sequence: ${result.sequence.join(' → ')}`, result }
    : { granted: false, reason: 'Granting this request would leave the system in an unsafe state, so it is denied.', result };
}
